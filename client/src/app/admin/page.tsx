import { redirect } from "next/navigation";
import { getAdminSession } from "@/Auth/NextAuthConfig";
import { ADMIN_CLIENT_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import { AdminDashboardClient } from "@/UI/Admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect(ADMIN_CLIENT_ROUTES.login);
  }

  return <AdminDashboardClient session={session} />;
}
