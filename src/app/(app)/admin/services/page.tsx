import { redirect } from "next/navigation";
import { can, requireUser } from "@/modules/identity";
import { ServiceAdminPanel } from "@/modules/services/components/service-admin-panel";

export const metadata = { title: "Services · IncidentHub" };

export default async function AdminServicesPage() {
  const user = await requireUser();
  if (!can(user.role, "admin.manage")) redirect("/dashboard");

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Services</h1>
        <p className="text-muted-foreground">The catalog of systems that incidents can impact.</p>
      </header>
      <ServiceAdminPanel />
    </div>
  );
}
