import { Crown } from "lucide-react";
import Link from "next/link";
import { UpdateDue } from "@/modules/timeline/components/update-due";
import { Card, CardContent } from "@/shared/ui/card";
import { SeverityBadge } from "@/shared/ui/severity-badge";
import { StatusBadge } from "@/shared/ui/status-badge";
import { isActiveStatus } from "../domain/incident-state-machine";
import type { IncidentSummary } from "../service/incident.service";

export function IncidentList({ incidents }: { incidents: IncidentSummary[] }) {
  if (incidents.length === 0) {
    return (
      <Card>
        <CardContent className="text-muted-foreground py-10 text-center text-sm">
          No incidents match. Adjust the filters, or declare a new incident.
        </CardContent>
      </Card>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {incidents.map((incident) => (
        <li key={incident.id}>
          <Link
            href={`/incidents/${incident.key}`}
            className="bg-card hover:border-primary/50 block rounded-lg border p-4 transition-colors"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-muted-foreground font-mono text-xs">{incident.key}</span>
              <SeverityBadge severity={incident.severity} />
              <StatusBadge status={incident.status} />
              <UpdateDue
                nextDueAt={incident.nextUpdateDueAt}
                active={isActiveStatus(incident.status)}
              />
            </div>
            <p className="mt-2 font-medium break-words">{incident.title}</p>
            <div className="text-muted-foreground mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <span className="flex items-center gap-1">
                <Crown className="size-3" aria-hidden />{" "}
                {incident.commander?.name ?? "No commander"}
              </span>
              <span>{incident.services.map((service) => service.name).join(", ")}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
