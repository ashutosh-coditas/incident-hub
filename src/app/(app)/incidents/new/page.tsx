import { redirect } from "next/navigation";
import { can, requireUser } from "@/modules/identity";
import { DeclareForm } from "@/modules/incidents/components/declare-form";
import { listServices } from "@/modules/services";
import { Card, CardContent } from "@/shared/ui/card";

export const metadata = { title: "Declare incident · IncidentHub" };

export default async function NewIncidentPage() {
  const user = await requireUser();
  if (!can(user.role, "incident.declare")) redirect("/incidents");

  const services = await listServices();

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Declare an incident</h1>
        <p className="text-muted-foreground">You become the commander. You can hand over later.</p>
      </header>
      <Card>
        <CardContent className="pt-6">
          {services.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              There are no services yet. An admin needs to add at least one service first.
            </p>
          ) : (
            <DeclareForm services={services} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
