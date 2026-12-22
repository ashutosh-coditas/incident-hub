/** Display metadata for timeline event types (text label always shown, never colour alone). */
export const EVENT_TYPES = {
  incident_declared: { label: "Declared", tone: "primary" },
  status_change: { label: "Status changed", tone: "info" },
  severity_change: { label: "Severity changed", tone: "warn" },
  update: { label: "Update", tone: "primary" },
  note: { label: "Note", tone: "muted" },
  role_change: { label: "Role change", tone: "muted" },
  action_created: { label: "Action added", tone: "muted" },
  action_updated: { label: "Action updated", tone: "muted" },
  action_completed: { label: "Action done", tone: "success" },
  action_dropped: { label: "Action dropped", tone: "muted" },
  resolved: { label: "Resolved", tone: "success" },
  closed: { label: "Closed", tone: "muted" },
  reopened: { label: "Reopened", tone: "warn" },
  postmortem_event: { label: "Postmortem", tone: "muted" },
} as const;

export type TimelineEventKind = keyof typeof EVENT_TYPES;
