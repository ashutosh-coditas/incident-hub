"use client";

import { AlertTriangle } from "lucide-react";
import { useNow } from "@/shared/hooks/use-now";
import { formatDuration } from "@/shared/lib/time";
import { isActionOverdue, type ActionStatus } from "../domain/action-status";

/** Due date with an overdue highlight (text + icon + colour). */
export function ActionDue({ dueAt, status }: { dueAt: string | null; status: ActionStatus }) {
  const now = useNow();
  if (!dueAt) return <span className="text-muted-foreground text-xs">No due date</span>;

  const due = new Date(dueAt);
  const overdue = now ? isActionOverdue(due, status, now) : false;
  const label = due.toISOString().slice(0, 16).replace("T", " ") + " UTC";

  if (overdue && now) {
    return (
      <span className="text-sev-1 flex items-center gap-1 text-xs font-medium">
        <AlertTriangle className="size-3" aria-hidden />
        Overdue by {formatDuration(now.getTime() - due.getTime())}
        <span className="text-muted-foreground font-mono font-normal">({label})</span>
      </span>
    );
  }
  return <span className="text-muted-foreground font-mono text-xs">Due {label}</span>;
}
