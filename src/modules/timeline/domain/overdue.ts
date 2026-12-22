import { SEVERITIES, type Severity } from "@/shared/config/design-tokens";
import { addMinutes } from "@/shared/lib/time";

/** Update cadence in minutes for a severity, or null when no cadence applies (SEV4). */
export function cadenceMinutes(severity: number): number | null {
  const entry = SEVERITIES[severity as Severity];
  return entry ? entry.updateEveryMinutes : null;
}

/** When the next status update is due, counted from `from`. Null for SEV4. */
export function computeNextDue(severity: number, from: Date): Date | null {
  const minutes = cadenceMinutes(severity);
  return minutes === null ? null : addMinutes(from, minutes);
}

export type UpdateState = "none" | "ok" | "due_soon" | "overdue";

const DUE_SOON_MS = 5 * 60_000;

/** Overdue flips exactly at the due time (`now >= due`). */
export function getUpdateState(nextDue: Date | null, now: Date): UpdateState {
  if (!nextDue) return "none";
  const remaining = nextDue.getTime() - now.getTime();
  if (remaining <= 0) return "overdue";
  if (remaining <= DUE_SOON_MS) return "due_soon";
  return "ok";
}
