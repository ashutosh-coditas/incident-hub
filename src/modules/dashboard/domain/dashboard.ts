export interface ActiveLike {
  severity: number;
  declaredAt: string;
  nextUpdateDueAt: string | null;
}

/** Most severe first (SEV1), and within a severity the longest-running incident first. */
export function sortActive<T extends ActiveLike>(incidents: T[]): T[] {
  return [...incidents].sort(
    (a, b) =>
      a.severity - b.severity ||
      new Date(a.declaredAt).getTime() - new Date(b.declaredAt).getTime(),
  );
}

/** Most recently resolved first. */
export function sortRecentlyResolved<T extends { resolvedAt: string | null }>(incidents: T[]): T[] {
  const time = (value: string | null) => (value ? new Date(value).getTime() : 0);
  return [...incidents].sort((a, b) => time(b.resolvedAt) - time(a.resolvedAt));
}

export interface Counters {
  active: number;
  bySeverity: Record<1 | 2 | 3 | 4, number>;
  overdueUpdates: number;
}

/** Counters are derived (`isOverdue` is the timeline rule, injected to keep this module pure) from the very same list that is displayed, so they cannot disagree. */
export function buildCounters(
  active: ActiveLike[],
  now: Date,
  isOverdue: (due: Date | null, now: Date) => boolean,
): Counters {
  const bySeverity: Counters["bySeverity"] = { 1: 0, 2: 0, 3: 0, 4: 0 };
  let overdueUpdates = 0;
  for (const incident of active) {
    if (incident.severity in bySeverity) bySeverity[incident.severity as 1 | 2 | 3 | 4] += 1;
    const due = incident.nextUpdateDueAt ? new Date(incident.nextUpdateDueAt) : null;
    if (isOverdue(due, now)) overdueUpdates += 1;
  }
  return { active: active.length, bySeverity, overdueUpdates };
}
