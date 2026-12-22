import Link from "next/link";
import { can, requireUser } from "@/modules/identity";
import { SEVERITIES } from "@/shared/config/design-tokens";
import { Badge } from "@/shared/ui/badge";
import { buttonVariants } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";

export const metadata = { title: "Dashboard · IncidentHub" };

// Placeholder until the dashboard module ships (Phase 5).
export default async function DashboardPage() {
  const user = await requireUser();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Welcome, {user.name}</h1>
        <p className="text-muted-foreground">
          You are signed in as <span className="text-foreground font-medium">{user.role}</span>.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>No active incidents</CardTitle>
          <CardDescription>
            Declaring and tracking incidents arrives in the next phases. Severity levels:
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {can(user.role, "incident.declare") && (
            <Link href="/incidents/new" className={buttonVariants()}>
              Declare incident
            </Link>
          )}
          <Link href="/incidents" className={buttonVariants({ variant: "outline" })}>
            View incidents
          </Link>
          {Object.values(SEVERITIES).map((s) => (
            <Badge key={s.label} className={s.badge}>
              {s.label} · {s.name}
            </Badge>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
