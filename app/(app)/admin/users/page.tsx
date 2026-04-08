import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { UserManagement } from "@/components/admin/user-management";
import { PageHeader } from "@/components/ui/page-header";
import { canAccessAdmin } from "@/lib/rbac";

export default async function AdminUsersPage() {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) {
    redirect("/dashboard");
  }

  return (
    <div>
      <PageHeader
        title="User management"
        description="Create accounts and assign roles for your organization."
      />
      <UserManagement />
    </div>
  );
}
