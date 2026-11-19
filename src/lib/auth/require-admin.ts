
import { getCurrentUser } from "./session";

export async function requireAdmin() {
  const currentUser = await getCurrentUser();

  if (!currentUser || currentUser.type !== "employee") {
    return {
      authorized: false as const,
      status: 401,
      message: "Employee authentication required.",
    };
  }

  if (currentUser.user.role !== "ADMIN") {
    return {
      authorized: false as const,
      status: 403,
      message: "Administrator access required.",
    };
  }

  return {
    authorized: true as const,
    user: currentUser.user,
  };
}
