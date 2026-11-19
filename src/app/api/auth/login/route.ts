
import { NextRequest, NextResponse } from "next/server";
import {
  loginCustomer,
  loginEmployee,
} from "@/lib/auth/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { email, password } = body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        { success: false, message: "Please enter your email and password." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Determine which login function to use.
    // The backend still verifies that the employee account exists.
    const isEmployee = normalizedEmail.endsWith("@bloom.com");

    const result = isEmployee
      ? await loginEmployee(normalizedEmail, password)
      : await loginCustomer(normalizedEmail, password);

    if (!result.success) {
      return NextResponse.json(result, { status: 401 });
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to log in. Please try again." },
      { status: 500 }
    );
  }
}
