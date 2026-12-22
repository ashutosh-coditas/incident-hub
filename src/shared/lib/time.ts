const MINUTE_MS = 60_000;

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * MINUTE_MS);
}

/** Whole minutes from `from` to `to` (negative when `to` is earlier). */
export function minutesBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / MINUTE_MS);
}

/**
 * Human-friendly relative time, e.g. "just now", "12 min ago", "in 5 min", "3 h ago".
 * `now` is injected so the function stays deterministic and testable.
 */
export function formatRelative(date: Date, now: Date): string {
  const diffMs = date.getTime() - now.getTime();
  const future = diffMs > 0;
  const minutes = Math.floor(Math.abs(diffMs) / MINUTE_MS);

  if (minutes < 1) return "just now";

  let unit: string;
  if (minutes < 60) unit = `${minutes} min`;
  else if (minutes < 60 * 24) unit = `${Math.floor(minutes / 60)} h`;
  else unit = `${Math.floor(minutes / (60 * 24))} d`;

  return future ? `in ${unit}` : `${unit} ago`;
}

/** Compact duration, e.g. "45s", "12m", "2h 14m", "3d 4h". Negative values are treated as 0. */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const totalMinutes = Math.floor(totalSeconds / 60);
  if (totalMinutes < 60) return `${totalMinutes}m`;
  const totalHours = Math.floor(totalMinutes / 60);
  if (totalHours < 24) return `${totalHours}h ${totalMinutes % 60}m`;
  return `${Math.floor(totalHours / 24)}d ${totalHours % 24}h`;
}
