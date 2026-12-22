"use client";

import { useNow } from "@/shared/hooks/use-now";
import { formatRelative } from "@/shared/lib/time";

/** "12 min ago" / "in 5 min" next to the absolute UTC time (relative text appears after hydration). */
export function RelativeTime({ iso }: { iso: string }) {
  const now = useNow();
  const date = new Date(iso);
  const absolute = `${date.toISOString().slice(11, 16)} UTC`;
  return (
    <time dateTime={iso} title={date.toISOString()}>
      {absolute}
      {now ? ` (${formatRelative(date, now)})` : ""}
    </time>
  );
}
