
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import { requireAdmin } from "@/lib/auth/require-admin";
import { EmployeeRole } from "@prisma/client";

// GET: Retrieve all employee accounts.
export async function GET() {
  try {
    const authorization = await requireAdmin();

    if (!authorization.authorized) {
      return NextResponse.json(
        { success: false, message: authorization.message },
        { status: authorization.status }
      );
    }

    const employees = await prisma.employee.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        active: true,
        mustChangePassword: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      employees,
    });
  } catch (error) {
    console.error("Employee retrieval error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to retrieve employees." },
      { status: 500 }
    );
  }
}

// POST: Create a new employee account.

export async function POST(request: NextRequest) {
  try {
    const authorization = await requireAdmin();

    if (!authorization.authorized) {
      return NextResponse.json(
        { success: false, message: authorization.message },
        { status: authorization.status }
      );
    }

    const body = await request.json();
    const { fullName, temporaryPassword, role } = body;

    if (
      typeof fullName !== "string" ||
      typeof temporaryPassword !== "string" ||
      typeof role !== "string"
    ) {
      return NextResponse.json(
        { success: false, message: "Please complete all required fields." },
        { status: 400 }
      );
    }

    const normalizedName = fullName.trim().replace(/\s+/g, " ");

    if (!normalizedName || normalizedName.length > 100) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid employee name." },
        { status: 400 }
      );
    }

    const nameParts = normalizedName.split(" ");

    if (nameParts.length < 2) {
      return NextResponse.json(
        { success: false, message: "Please enter both a first and last name." },
        { status: 400 }
      );
    }

    if (
      temporaryPassword.length < 8 ||
      Buffer.byteLength(temporaryPassword, "utf8") > 72
    ) {
      return NextResponse.json(
        { success: false, message: "The password must be 8–72 bytes long." },
        { status: 400 }
      );
    }

    if (
      role !== EmployeeRole.ADMIN &&
      role !== EmployeeRole.EMPLOYEE
    ) {
      return NextResponse.json(
        { success: false, message: "Please select a valid employee role." },
        { status: 400 }
      );
    }

    // Generate firstname.lastname@bloom.com.
    const firstName = nameParts[0];
    const lastName = nameParts[nameParts.length - 1];

    function createEmailPart(value: string) {
      return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
    }

    const emailBase =
      `${createEmailPart(firstName)}.${createEmailPart(lastName)}`;

    if (!emailBase || emailBase === ".") {
      return NextResponse.json(
        { success: false, message: "Unable to generate an employee email." },
        { status: 400 }
      );
    }

    let email = `${emailBase}@bloom.com`;
    let suffix = 2;

    // Handle duplicate employee names or existing customer emails.
    while (
      await prisma.employee.findUnique({ where: { email } }) ||
      await prisma.customer.findUnique({ where: { email } })
    ) {
      email = `${emailBase}${suffix}@bloom.com`;
      suffix++;
    }

    const passwordHash = await hashPassword(temporaryPassword);

    const employee = await prisma.employee.create({
      data: {
        fullName: normalizedName,
        email,
        passwordHash,
        role: role as EmployeeRole,
        active: true,
        mustChangePassword: false,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        active: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Employee account created successfully.",
        employee,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Employee creation error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to create employee account." },
      { status: 500 }
    );
  }
}
