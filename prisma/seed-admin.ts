
import "dotenv/config";

import { PrismaClient, EmployeeRole } from "@prisma/client";
import { hashPassword } from "../src/lib/auth/password";

const prisma = new PrismaClient();

async function main() {
  const fullName = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_TEMP_PASSWORD;

  if (!fullName || !email || !password) {
    throw new Error(
      "Missing ADMIN_NAME, ADMIN_EMAIL, or ADMIN_TEMP_PASSWORD environment variables."
    );
  }

  if (!email.endsWith("@bloom.com")) {
    throw new Error("The initial administrator must use an @bloom.com email.");
  }

  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("The temporary password must be 8–72 bytes long.");
  }

  const existingAdmin = await prisma.employee.findFirst({
    where: { role: EmployeeRole.ADMIN },
  });

  if (existingAdmin) {
    throw new Error(
      "An administrator already exists. Initial administrator setup is disabled."
    );
  }

  const existingEmployee = await prisma.employee.findUnique({
    where: { email },
  });

  if (existingEmployee) {
    throw new Error("An employee account already exists with this email.");
  }

  const passwordHash = await hashPassword(password);

  const admin = await prisma.employee.create({
    data: {
      fullName,
      email,
      passwordHash,
      role: EmployeeRole.ADMIN,
      active: true,
      mustChangePassword: true,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
    },
  });

  console.log("Initial administrator created successfully:");
  console.log(admin);
}

main()
  .catch((error) => {
    console.error("Administrator setup failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

  