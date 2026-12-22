import type { IncidentStatus } from "@/shared/config/design-tokens";

export const STATUS_ORDER: readonly IncidentStatus[] = [
  "investigating",
  "identified",
  "monitoring",
  "resolved",
  "closed",
];

/** Statuses an incident can be moved between with a plain status change. */
export const ACTIVE_STATUSES = ["investigating", "identified", "monitoring"] as const;
export type ActiveStatus = (typeof ACTIVE_STATUSES)[number];

export function isActiveStatus(status: IncidentStatus): status is ActiveStatus {
  return (ACTIVE_STATUSES as readonly string[]).includes(status);
}

export type Check = { ok: true } | { ok: false; reason: string };
const ok: Check = { ok: true };
const fail = (reason: string): Check => ({ ok: false, reason });

/**
 * Plain status change (not resolve/close): the commander may skip forward or go back ONE step,
 * only among the active statuses.
 */
export function checkStatusChange(from: IncidentStatus, to: IncidentStatus): Check {
  if (from === "closed") return fail("This incident is closed. Ask an admin to reopen it.");
  if (from === "resolved") return fail("This incident is resolved. Reopen it to change status.");
  if (to === "resolved") return fail("Use Resolve and provide a resolution summary.");
  if (to === "closed") return fail("Use Close after the incident is resolved.");
  if (from === to) return fail(`The incident is already ${to}.`);

  const distance = STATUS_ORDER.indexOf(to) - STATUS_ORDER.indexOf(from);
  if (distance < -1) return fail("You can only go back one step.");
  return ok;
}

export function checkResolve(from: IncidentStatus, summary: string): Check {
  if (!isActiveStatus(from)) return fail(`The incident is already ${from}.`);
  if (summary.trim().length === 0) return fail("A resolution summary is required.");
  return ok;
}

export function checkClose(
  from: IncidentStatus,
  options: { hasPostmortem: boolean; skipReason?: string },
): Check {
  if (from === "closed") return fail("The incident is already closed.");
  if (from !== "resolved") return fail("Resolve the incident before closing it.");
  if (!options.hasPostmortem && !options.skipReason?.trim()) {
    return fail("Write a postmortem or give a reason for skipping it.");
  }
  return ok;
}

export type ReopenAction = "incident.reopenResolved" | "incident.reopenClosed";

/** Which permission a reopen needs, or an error when the incident cannot be reopened. */
export function checkReopen(
  from: IncidentStatus,
): { ok: true; action: ReopenAction } | { ok: false; reason: string } {
  if (from === "resolved") return { ok: true, action: "incident.reopenResolved" };
  if (from === "closed") return { ok: true, action: "incident.reopenClosed" };
  return { ok: false, reason: "Only resolved or closed incidents can be reopened." };
}

/** Status a reopened incident returns to. */
export const REOPEN_STATUS: ActiveStatus = "investigating";
