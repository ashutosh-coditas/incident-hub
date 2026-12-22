import Link from "next/link";
import { listMyActions } from "@/modules/actions";
import { ActionDue } from "@/modules/actions/components/action-due";
import { requireUser } from "@/modules/identity";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent } from "@/shared/ui/card";

export const metadata = { title: "My actions · IncidentHub" };

export default async function MyActionsPage() {
  const user = await requireUser();
  const actions = await listMyActions(user);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">My actions</h1>
        <p className="text-muted-foreground">
          {actions.length} open {actions.length === 1 ? "action" : "actions"} across all incidents.
        </p>
      </header>

      {actions.length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground py-10 text-center text-sm">
            Nothing assigned to you. Nice.
          </CardContent>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {actions.map((action) => (
            <li key={action.id}>
              <Link
                href={`/incidents/${action.incidentKey}`}
                className="bg-card hover:border-primary/50 block rounded-lg border p-4 transition-colors"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-muted-foreground font-mono text-xs">
                    {action.incidentKey}
                  </span>
                  <Badge className="border-border bg-muted text-muted-foreground">
                    {action.status === "in_progress" ? "In progress" : "Open"}
                  </Badge>
                  <Badge className="border-border bg-muted text-muted-foreground">
                    {action.kind === "follow_up" ? "Follow-up" : "Mitigation"}
                  </Badge>
                </div>
                <p className="mt-2 font-medium break-words">{action.title}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 text-xs">
                  <span className="text-muted-foreground truncate">{action.incidentTitle}</span>
                  <ActionDue dueAt={action.dueAt} status={action.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
