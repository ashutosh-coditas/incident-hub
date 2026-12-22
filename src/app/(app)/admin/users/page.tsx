import { redirect } from "next/navigation";
import { can, requireUser } from "@/modules/identity";
import { UserAdminPanel } from "@/modules/identity/components/user-admin-panel";

export const metadata = { title: "Users · IncidentHub" };

export default async function AdminUsersPage() {
  const user = await requireUser();
  if (!can(user.role, "admin.manage")) redirect("/dashboard");

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Users</h1>
        <p className="text-muted-foreground">Manage accounts and roles.</p>
      </header>
      <UserAdminPanel currentUserId={user.id} />
    </div>
  );
}
