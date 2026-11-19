
import { NextRequest, NextResponse } from "next/server";
import { registerCustomer } from "@/lib/auth/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { fullName, email, password, confirmPassword } = body;

    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      typeof confirmPassword !== "string"
    ) {
      return NextResponse.json(
        { success: false, message: "Please complete all required fields." },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { success: false, message: "Passwords do not match." },
        { status: 400 }
      );
    }

    const result = await registerCustomer(fullName, email, password);

    if (!result.success) {
      return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to create your account. Please try again." },
      { status: 500 }
    );
  }
}
