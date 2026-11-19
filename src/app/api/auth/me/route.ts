
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";

export async function GET() {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        {
          success: true,
          authenticated: false,
          user: null,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        authenticated: true,
        user: currentUser,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Current-user lookup error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify your session.",
      },
      { status: 500 }
    );
  }
}
