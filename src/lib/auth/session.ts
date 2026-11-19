
import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const SESSION_COOKIE = "bloom_session";
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

type SessionOwner =
  | { customerId: string; employeeId?: never }
  | { employeeId: string; customerId?: never };

export async function createSession(owner: SessionOwner) {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DURATION);

  await prisma.session.create({
    data: {
      tokenHash,
      customerId: owner.customerId ?? null,
      employeeId: owner.employeeId ?? null,
      expiresAt,
    },
  });

  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  const session = await prisma.session.findUnique({
    where: {
      tokenHash: hashToken(token),
    },
    include: {
      customer: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
      employee: {
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          active: true,
          mustChangePassword: true,
        },
      },
    },
  });

  if (!session || session.expiresAt <= new Date()) {
    if (session) {
      await prisma.session.delete({
        where: { id: session.id },
      });
    }

    cookieStore.delete(SESSION_COOKIE);
    return null;
  }

  if (session.customer && !session.employee) {
    return {
      type: "customer" as const,
      user: session.customer,
    };
  }

  if (session.employee && !session.customer) {
    if (!session.employee.active) {
      await prisma.session.delete({
        where: { id: session.id },
      });

      cookieStore.delete(SESSION_COOKIE);
      return null;
    }

    return {
      type: "employee" as const,
      user: {
        id: session.employee.id,
        fullName: session.employee.fullName,
        email: session.employee.email,
        role: session.employee.role,
        mustChangePassword: session.employee.mustChangePassword,
      },
    };
  }

  // Invalid session: it must belong to exactly one account type.
  await prisma.session.delete({
    where: { id: session.id },
  });

  cookieStore.delete(SESSION_COOKIE);
  return null;
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    await prisma.session.deleteMany({
      where: {
        tokenHash: hashToken(token),
      },
    });
  }

  cookieStore.delete(SESSION_COOKIE);
}
