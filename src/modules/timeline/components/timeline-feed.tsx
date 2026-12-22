"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useNow } from "@/shared/hooks/use-now";
import { fetchJson } from "@/shared/lib/fetch-json";
import { formatRelative } from "@/shared/lib/time";
import { Badge } from "@/shared/ui/badge";
import { describeEvent } from "../domain/describe-event";
import { EVENT_TYPES, type TimelineEventKind } from "../domain/event-types";
import type { TimelineEventDto, TimelinePage } from "../service/timeline.service";

const POLL_MS = 7000;

const TONES = {
  primary: "border-primary/40 bg-primary/15 text-primary",
  info: "border-st-monitoring/40 bg-st-monitoring/15 text-st-monitoring",
  warn: "border-sev-3/40 bg-sev-3/15 text-sev-3",
  success: "border-st-resolved/40 bg-st-resolved/15 text-st-resolved",
  muted: "border-border bg-muted text-muted-foreground",
} as const;

interface FeedState {
  events: TimelineEventDto[];
  cursor: string;
}

/** Append events not seen yet (events are unique by id, so a retry never duplicates). */
function merge(previous: TimelineEventDto[], incoming: TimelineEventDto[]): TimelineEventDto[] {
  const known = new Set(previous.map((event) => event.id));
  return [...previous, ...incoming.filter((event) => !known.has(event.id))];
}

export const timelineQueryKey = (incidentKey: string) => ["timeline", incidentKey] as const;

/**
 * Live feed. Polls `GET /timeline?after=<cursor>` every few seconds and only fetches events it has
 * not seen. When new events arrive, the surrounding page (header, actions) is refreshed too.
 */
export function TimelineFeed({ incidentKey }: { incidentKey: string }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const now = useNow();
  const queryKey = timelineQueryKey(incidentKey);

  const { data, isLoading, isError } = useQuery<FeedState>({
    queryKey,
    refetchInterval: POLL_MS,
    queryFn: async () => {
      const previous = queryClient.getQueryData<FeedState>(queryKey) ?? { events: [], cursor: "0" };
      const page = await fetchJson<TimelinePage>(
        `/api/incidents/${incidentKey}/timeline?after=${previous.cursor}`,
      );
      return { events: merge(previous.events, page.events), cursor: page.cursor };
    },
  });

  const lastCursor = useRef<string | null>(null);
  const cursor = data?.cursor;
  useEffect(() => {
    if (cursor === undefined) return;
    if (lastCursor.current !== null && lastCursor.current !== cursor) router.refresh();
    lastCursor.current = cursor;
  }, [cursor, router]);

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading timeline…</p>;
  if (isError && !data)
    return <p className="text-destructive text-sm">Could not load the timeline.</p>;

  const events = [...(data?.events ?? [])].reverse();
  if (events.length === 0) return <p className="text-muted-foreground text-sm">No events yet.</p>;

  return (
    <ol className="relative flex flex-col gap-4 border-l pl-5" aria-label="Incident timeline">
      {events.map((event) => {
        const { label, text } = describeEvent(event);
        const tone = EVENT_TYPES[event.type as TimelineEventKind]?.tone ?? "muted";
        const created = new Date(event.createdAt);
        return (
          <li key={event.id} className="relative">
            <span
              className="bg-border absolute top-1.5 -left-[26px] size-2.5 rounded-full"
              aria-hidden
            />
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge className={TONES[tone]}>{label}</Badge>
              <span className="text-muted-foreground font-medium">
                {event.actor?.name ?? "System"}
              </span>
              <time
                dateTime={event.createdAt}
                title={created.toISOString()}
                className="text-muted-foreground font-mono"
              >
                {created.toISOString().slice(11, 19)} UTC
                {now ? ` · ${formatRelative(created, now)}` : ""}
              </time>
            </div>
            {text && <p className="mt-1 text-sm break-words whitespace-pre-wrap">{text}</p>}
          </li>
        );
      })}
    </ol>
  );
}
