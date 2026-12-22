import { Clock, Layers, UserRound } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent } from "@/shared/ui/card";
import { SeverityBadge } from "@/shared/ui/severity-badge";
import { StatusBadge } from "@/shared/ui/status-badge";
import { describeImpact, describeStatus } from "../domain/plain-language";
import type { StakeholderView } from "../service/stakeholder.service";
import { AutoRefresh } from "./auto-refresh";
import { RelativeTime } from "./relative-time";

/** Read-only and phone-first. Contains no forms, buttons or links that change anything. */
export function StakeholderPage({ view }: { view: StakeholderView }) {
  const status = describeStatus(view.status);

  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-5">
      <AutoRefresh />
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground font-mono text-sm">{view.key}</span>
          <StatusBadge status={view.status} />
          <SeverityBadge severity={view.severity} withName />
        </div>
        <h1 className="text-2xl font-bold tracking-tight break-words">{view.title}</h1>
        <p className="text-muted-foreground text-sm">{describeImpact(view.severity)}</p>
      </header>

      <Card>
        <CardContent className="flex flex-col gap-3 pt-6">
          <p className="text-xl font-semibold">{status.headline}</p>
          <p className="text-muted-foreground text-sm">{status.detail}</p>
          {view.latestUpdate ? (
            <div className="border-primary border-l-4 pl-4">
              <p className="text-lg break-words whitespace-pre-wrap">{view.latestUpdate.message}</p>
              <p className="text-muted-foreground mt-2 text-xs">
                Latest update at <RelativeTime iso={view.latestUpdate.createdAt} />
              </p>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">
              No update has been posted yet. The team will share one as soon as there is news.
            </p>
          )}
        </CardContent>
      </Card>

      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        <div className="flex items-start gap-2">
          <Layers className="text-muted-foreground mt-0.5 size-4" aria-hidden />
          <div>
            <dt className="text-muted-foreground">Affected services</dt>
            <dd className="mt-1 flex flex-wrap gap-2">
              {view.services.map((name) => (
                <Badge key={name} className="border-border bg-muted text-foreground">
                  {name}
                </Badge>
              ))}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <UserRound className="text-muted-foreground mt-0.5 size-4" aria-hidden />
          <div>
            <dt className="text-muted-foreground">Incident lead</dt>
            <dd className="mt-1 font-medium">{view.commander ?? "Not assigned yet"}</dd>
          </div>
        </div>
        <div className="flex items-start gap-2 sm:col-span-2">
          <Clock className="text-muted-foreground mt-0.5 size-4" aria-hidden />
          <div>
            <dt className="text-muted-foreground">{view.active ? "Next update" : "Resolved"}</dt>
            <dd className="mt-1 font-medium">
              {view.active ? (
                view.nextUpdateDueAt ? (
                  <RelativeTime iso={view.nextUpdateDueAt} />
                ) : (
                  "We will post an update when there is news"
                )
              ) : view.resolvedAt ? (
                <RelativeTime iso={view.resolvedAt} />
              ) : (
                "Yes"
              )}
            </dd>
          </div>
        </div>
      </dl>

      {view.earlierUpdates.length > 0 && (
        <section aria-labelledby="earlier-heading" className="flex flex-col gap-3">
          <h2 id="earlier-heading" className="text-muted-foreground text-sm font-semibold">
            Earlier updates
          </h2>
          <ul className="flex flex-col gap-3">
            {view.earlierUpdates.map((update) => (
              <li key={update.id} className="bg-card rounded-lg border p-3 text-sm">
                <p className="break-words whitespace-pre-wrap">{update.message}</p>
                <p className="text-muted-foreground mt-1 text-xs">
                  <RelativeTime iso={update.createdAt} />
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-muted-foreground text-xs">This page refreshes automatically.</p>
    </article>
  );
}
