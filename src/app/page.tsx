import { SEVERITIES, STATUSES } from "@/shared/config/design-tokens";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";

// Placeholder home page for the scaffold phase. Replaced by the dashboard in a later phase.
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 p-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">IncidentHub</h1>
        <p className="text-muted-foreground">
          Coordinate people, understand what is broken, communicate updates, track actions and
          document what happened.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Foundation ready</CardTitle>
          <CardDescription>
            Scaffold, theme tokens and database wiring are in place. Features arrive module by
            module.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {Object.values(SEVERITIES).map((s) => (
              <Badge key={s.label} className={s.badge}>
                {s.label} · {s.name}
              </Badge>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.values(STATUSES).map((s) => (
              <Badge key={s.label} className={s.badge}>
                {s.label}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
