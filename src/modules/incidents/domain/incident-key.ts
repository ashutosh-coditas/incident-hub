/** Human-readable incident key derived from the database sequence number: 7 -> "INC-007". */
export function formatIncidentKey(number: number): string {
  return `INC-${String(number).padStart(3, "0")}`;
}

/** "INC-007" (any case) -> 7, anything else -> null. */
export function parseIncidentKey(key: string): number | null {
  const match = /^INC-(\d{1,9})$/i.exec(key.trim());
  if (!match) return null;
  const number = Number(match[1]);
  return number > 0 ? number : null;
}
