"use client";

import { Clock, Crown } from "lucide-react";
import { UpdateDue } from "@/modules/timeline/components/update-due";
import { useNow } from "@/shared/hooks/use-now";
import { formatDuration } from "@/shared/lib/time";
import { SeverityBadge } from "@/shared/ui/severity-badge";
import { isActiveStatus } from "../domain/incident-state-machine";
import type { IncidentDetail } from "../service/incident.service";
import { StatusStepper } from "./status-stepper";

/** Everything you need at a glance: severity, status, commander, elapsed time, next update due. */
export function IncidentHeader({ incident }: { incident: IncidentDetail }) {
  const now = useNow();
  const start = new Date(incident.declaredAt).getTime();
  const end = incident.closedAt ?? incident.resolvedAt;
  const elapsedMs = (end ? new Date(end) : now)?.getTime();

  return (
    <header className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground font-mono text-sm">{incident.key}</span>
        <SeverityBadge severity={incident.severity} withName />
      </div>
      <h1 className="text-2xl font-bold tracking-tight break-words">{incident.title}</h1>
      <StatusStepper status={incident.status} />
      <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <span className="flex items-center gap-1.5">
          <Crown className="size-4" aria-hidden />
          Commander:{" "}
          <span className="text-foreground font-medium">
            {incident.commander?.name ?? "Unassigned"}
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="size-4" aria-hidden />
          {end ? "Duration" : "Elapsed"}:{" "}
          <span className="text-foreground font-mono">
            {elapsedMs === undefined ? "…" : formatDuration(elapsedMs - start)}
          </span>
        </span>
        <UpdateDue nextDueAt={incident.nextUpdateDueAt} active={isActiveStatus(incident.status)} />
      </div>
    </header>
  );
}
