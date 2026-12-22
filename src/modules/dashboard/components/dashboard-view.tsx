"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { ActionDue } from "@/modules/actions/components/action-due";
import { IncidentList } from "@/modules/incidents/components/incident-list";
import { SEVERITIES } from "@/shared/config/design-tokens";
import { fetchJson } from "@/shared/lib/fetch-json";
import { Badge } from "@/shared/ui/badge";
import { Button, buttonVariants } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { cn } from "@/shared/lib/utils";
import type { DashboardData } from "../service/dashboard.service";

const POLL_MS = 10_000;

function Counter({ label, value, tone }: { label: string; value: number; tone?: string }) {
  return (
    <div className="bg-card rounded-lg border p-3">
      <p className={cn("text-2xl leading-none font-bold", tone)}>{value}</p>
      <p className="text-muted-foreground mt-1 text-xs">{label}</p>
    </div>
  );
}

interface Props {
  initial: DashboardData;
  canDeclare: boolean;
}

/** Server-rendered first paint, then refreshed by polling. */
export function DashboardView({ initial, canDeclare }: Props) {
  const { data } = useQuery<DashboardData>({
    queryKey: ["dashboard"],
    queryFn: () => fetchJson<DashboardData>("/api/dashboard"),
    initialData: initial,
    refetchInterval: POLL_MS,
  });
  const { counters, active, recentlyResolved, myActions } = data;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <form
          action="/incidents"
          method="get"
          className="flex w-full min-w-0 gap-2 sm:w-auto sm:flex-1"
          role="search"
        >
          <input type="hidden" name="status" value="all" />
          <Input
            name="q"
            placeholder="Search incidents by title or key (INC-007)"
            aria-label="Search incidents"
            maxLength={100}
            className="min-w-0 flex-1"
          />
          <Button type="submit" variant="outline" aria-label="Search">
            <Search className="size-4" />
          </Button>
        </form>
        {canDeclare && (
          <Link href="/incidents/new" className={buttonVariants({ size: "lg" })}>
            <Plus className="size-4" /> Declare incident
          </Link>
        )}
      </div>

      <section
        aria-label="Counters"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7"
      >
        <Counter label="Active incidents" value={counters.active} />
        {([1, 2, 3, 4] as const).map((severity) => (
          <Counter
            key={severity}
            label={`${SEVERITIES[severity].label} ${SEVERITIES[severity].name}`}
            value={counters.bySeverity[severity]}
          />
        ))}
        <Counter
          label="Updates overdue"
          value={counters.overdueUpdates}
          tone={counters.overdueUpdates > 0 ? "text-sev-1" : undefined}
        />
        <Counter
          label="My open actions"
          value={counters.myOpenActions}
          tone={counters.myOverdueActions > 0 ? "text-sev-1" : undefined}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <section aria-labelledby="active-heading" className="flex min-w-0 flex-col gap-3">
          <h2 id="active-heading" className="text-lg font-semibold">
            Active incidents
          </h2>
          {active.length === 0 ? (
            <Card>
              <CardContent className="text-muted-foreground py-10 text-center text-sm">
                {canDeclare
                  ? "All quiet. Nothing is on fire. If something breaks, declare an incident."
                  : "All quiet. Nothing is on fire."}
              </CardContent>
            </Card>
          ) : (
            <IncidentList incidents={active} />
          )}
        </section>

        <aside className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>My open actions</CardTitle>
            </CardHeader>
            <CardContent>
              {myActions.length === 0 ? (
                <p className="text-muted-foreground text-sm">Nothing assigned to you.</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {myActions.slice(0, 6).map((action) => (
                    <li key={action.id}>
                      <Link
                        href={`/incidents/${action.incidentKey}`}
                        className="hover:bg-muted/50 -mx-2 block rounded-md px-2 py-1"
                      >
                        <p className="text-sm font-medium break-words">{action.title}</p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2">
                          <span className="text-muted-foreground font-mono text-xs">
                            {action.incidentKey}
                          </span>
                          <ActionDue dueAt={action.dueAt} status={action.status} />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {myActions.length > 6 && (
                <Link href="/actions" className="text-primary mt-3 block text-sm underline">
                  See all {myActions.length}
                </Link>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Recently resolved</CardTitle>
            </CardHeader>
            <CardContent>
              {recentlyResolved.length === 0 ? (
                <p className="text-muted-foreground text-sm">No resolved incidents yet.</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {recentlyResolved.map((incident) => (
                    <li key={incident.id}>
                      <Link
                        href={`/incidents/${incident.key}`}
                        className="hover:bg-muted/50 -mx-2 block rounded-md px-2 py-1"
                      >
                        <p className="text-sm font-medium break-words">{incident.title}</p>
                        <div className="mt-0.5 flex items-center gap-2">
                          <span className="text-muted-foreground font-mono text-xs">
                            {incident.key}
                          </span>
                          <Badge className="border-border bg-muted text-muted-foreground">
                            SEV{incident.severity}
                          </Badge>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                href="/incidents?status=all"
                className="text-primary mt-3 block text-sm underline"
              >
                Browse all incidents
              </Link>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
