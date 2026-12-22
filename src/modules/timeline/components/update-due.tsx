"use client";

import { AlarmClock, AlertTriangle, CheckCircle2, MinusCircle } from "lucide-react";
import { useNow } from "@/shared/hooks/use-now";
import { formatDuration } from "@/shared/lib/time";
import { Badge } from "@/shared/ui/badge";
import { getUpdateState } from "../domain/overdue";

/** "Next update due" indicator: text + icon + colour, flips to overdue exactly at the due time. */
export function UpdateDue({ nextDueAt, active }: { nextDueAt: string | null; active: boolean }) {
  const now = useNow();

  if (!active) return null;
  if (!nextDueAt) {
    return (
      <Badge className="border-border bg-muted text-muted-foreground">
        <MinusCircle className="size-3" /> No update cadence
      </Badge>
    );
  }
  if (!now) {
    return (
      <Badge className="border-border bg-muted text-muted-foreground">
        <AlarmClock className="size-3" /> Next update…
      </Badge>
    );
  }

  const due = new Date(nextDueAt);
  const state = getUpdateState(due, now);
  const delta = formatDuration(Math.abs(due.getTime() - now.getTime()));

  if (state === "overdue") {
    return (
      <Badge className="border-sev-1/40 bg-sev-1/15 text-sev-1">
        <AlertTriangle className="size-3" /> Update overdue by {delta}
      </Badge>
    );
  }
  if (state === "due_soon") {
    return (
      <Badge className="border-sev-3/40 bg-sev-3/15 text-sev-3">
        <AlarmClock className="size-3" /> Update due in {delta}
      </Badge>
    );
  }
  return (
    <Badge className="border-st-resolved/40 bg-st-resolved/15 text-st-resolved">
      <CheckCircle2 className="size-3" /> Next update in {delta}
    </Badge>
  );
}
