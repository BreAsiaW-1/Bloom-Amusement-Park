
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import { verifyPassword, hashPassword } from "@/lib/auth/password";

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.type !== "employee") {
      return NextResponse.json(
        { success: false, message: "Employee authentication required." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const currentPassword = body.currentPassword;
    const newPassword = body.newPassword;
    const confirmPassword = body.confirmPassword;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return NextResponse.json(
        { success: false, message: "All password fields are required." },
        { status: 400 }
      );
    }

    if (typeof newPassword !== "string" || newPassword.length < 8) {
      return NextResponse.json(
        { success: false, message: "New password must be at least 8 characters." },
        { status: 400 }
      );
    }

    if (Buffer.byteLength(newPassword, "utf8") > 72) {
      return NextResponse.json(
        { success: false, message: "New password is too long." },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { success: false, message: "New passwords do not match." },
        { status: 400 }
      );
    }

    const employee = await prisma.employee.findUnique({
      where: { id: currentUser.user.id },
    });

    if (!employee || !employee.active) {
      return NextResponse.json(
        { success: false, message: "Employee account not found or inactive." },
        { status: 404 }
      );
    }

    const passwordIsValid = await verifyPassword(
      currentPassword,
      employee.passwordHash
    );

    if (!passwordIsValid) {
      return NextResponse.json(
        { success: false, message: "Current password is incorrect." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(newPassword);

    await prisma.employee.update({
      where: { id: employee.id },
      data: {
        passwordHash,
        mustChangePassword: false,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("Change password error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong while changing your password." },
      { status: 500 }
    );
  }
}
