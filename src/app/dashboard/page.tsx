export const instant = false;
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import DashboardClient from "./dashboard-client";

export default async function DashboardPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser || currentUser.type !== "employee") {
    redirect("/login");
  }

  return (
    <DashboardClient
      user={{
        id: currentUser.user.id,
        fullName: currentUser.user.fullName,
        email: currentUser.user.email,
        role: currentUser.user.role,
      }}
    />
  );
}
