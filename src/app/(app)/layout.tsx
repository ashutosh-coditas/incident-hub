import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { can, getCurrentUser } from "@/modules/identity";
import { UserMenu } from "@/modules/identity/components/user-menu";
import { AppShell } from "@/shared/ui/app-shell";
import type { NavItem } from "@/shared/ui/nav-links";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // Items are added here as modules ship (incidents, actions, services, ...).
  const nav: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
    { href: "/incidents", label: "Incidents", icon: "incidents" },
    { href: "/actions", label: "My actions", icon: "actions" },
  ];
  if (can(user.role, "admin.manage")) {
    nav.push({ href: "/admin/services", label: "Services", icon: "services" });
    nav.push({ href: "/admin/users", label: "Users", icon: "users" });
  }

  return (
    <AppShell nav={nav} userMenu={<UserMenu name={user.name} role={user.role} />}>
      {children}
    </AppShell>
  );
}
