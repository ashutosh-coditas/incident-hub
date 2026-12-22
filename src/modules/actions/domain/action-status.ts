export const ACTION_STATUSES = ["open", "in_progress", "done", "dropped"] as const;
export type ActionStatus = (typeof ACTION_STATUSES)[number];

export type Check = { ok: true } | { ok: false; reason: string };
const ok: Check = { ok: true };
const fail = (reason: string): Check => ({ ok: false, reason });

/**
 * Open -> In progress -> Done, with Dropped (reason required) possible from an unfinished action.
 * A finished (Done/Dropped) action can only be put back to Open.
 */
export function checkActionStatusChange(
  from: ActionStatus,
  to: ActionStatus,
  dropReason?: string,
): Check {
  if (from === to) return fail(`The action is already ${to.replace("_", " ")}.`);
  if (from === "done" || from === "dropped") {
    return to === "open" ? ok : fail("Reopen the action first.");
  }
  if (to === "dropped" && !dropReason?.trim())
    return fail("Give a reason for dropping the action.");
  return ok;
}

export function isFinished(status: ActionStatus): boolean {
  return status === "done" || status === "dropped";
}

/** Overdue only while unfinished and the due time has passed. */
export function isActionOverdue(dueAt: Date | null, status: ActionStatus, now: Date): boolean {
  return dueAt !== null && !isFinished(status) && dueAt.getTime() < now.getTime();
}

/** Due dates cannot be in the past when an action is created. */
export function checkDueDate(dueAt: Date | null, now: Date): Check {
  if (dueAt && dueAt.getTime() < now.getTime()) return fail("The due date cannot be in the past.");
  return ok;
}
