import { can, requireUser } from "@/modules/identity";
import { getDashboard } from "@/modules/dashboard";
import { DashboardView } from "@/modules/dashboard/components/dashboard-view";

export const metadata = { title: "Dashboard · IncidentHub" };

export default async function DashboardPage() {
  const user = await requireUser();
  const data = await getDashboard(user);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">What is on fire, and what is on you.</p>
      </header>
      <DashboardView initial={data} canDeclare={can(user.role, "incident.declare")} />
    </div>
  );
}
