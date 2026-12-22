import type { PublicUser } from "@/modules/identity";
import { getIncident } from "@/modules/incidents";
import { listStatusUpdates } from "@/modules/timeline";
import type { IncidentStatus } from "@/shared/config/design-tokens";

export interface StakeholderView {
  key: string;
  title: string;
  severity: number;
  status: IncidentStatus;
  active: boolean;
  services: string[];
  commander: string | null;
  declaredAt: string;
  resolvedAt: string | null;
  /** Only meaningful while the incident is active and has an update cadence. */
  nextUpdateDueAt: string | null;
  latestUpdate: { message: string; createdAt: string } | null;
  earlierUpdates: { id: string; message: string; createdAt: string }[];
}

/**
 * Read-only projection of an incident for non-engineers. It deliberately exposes status updates
 * only: no internal notes, actions, participants (except the commander), emails or descriptions.
 */
export async function getStakeholderView(user: PublicUser, key: string): Promise<StakeholderView> {
  const { incident } = await getIncident(user, key);
  const updates = await listStatusUpdates(incident.id, 4);
  const active = !["resolved", "closed"].includes(incident.status);
  const [latest, ...earlier] = updates;

  return {
    key: incident.key,
    title: incident.title,
    severity: incident.severity,
    status: incident.status,
    active,
    services: incident.services.map((service) => service.name),
    commander: incident.commander?.name ?? null,
    declaredAt: incident.declaredAt,
    resolvedAt: incident.resolvedAt,
    nextUpdateDueAt: active ? incident.nextUpdateDueAt : null,
    latestUpdate: latest ? { message: latest.message, createdAt: latest.createdAt } : null,
    earlierUpdates: earlier.map(({ id, message, createdAt }) => ({ id, message, createdAt })),
  };
}
