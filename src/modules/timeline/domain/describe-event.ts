import { EVENT_TYPES, type TimelineEventKind } from "./event-types";

export interface EventLike {
  type: string;
  payload: Record<string, unknown>;
}

const str = (value: unknown): string => (typeof value === "string" ? value : "");
const sev = (value: unknown): string => (typeof value === "number" ? `SEV${value}` : "?");
const status = (value: unknown): string => {
  const text = str(value);
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "?";
};

/** Plain-text description of an event. Always rendered as text by the UI (never as HTML). */
export function describeEvent(event: EventLike): { label: string; text: string } {
  const label = EVENT_TYPES[event.type as TimelineEventKind]?.label ?? event.type;
  const p = event.payload;

  switch (event.type) {
    case "incident_declared":
      return { label, text: `${sev(p.severity)}: ${str(p.title)}` };
    case "status_change":
      return { label, text: `${status(p.from)} → ${status(p.to)}` };
    case "severity_change":
      return { label, text: `${sev(p.from)} → ${sev(p.to)}` };
    case "update":
      return { label, text: str(p.message) };
    case "note":
      return { label, text: str(p.message) };
    case "resolved":
      return { label, text: str(p.summary) };
    case "closed":
      return {
        label,
        text:
          p.postmortem === false
            ? `Postmortem skipped: ${str(p.skipReason)}`
            : "Postmortem on file",
      };
    case "reopened": {
      const reason = str(p.reason);
      return { label, text: `Reopened from ${status(p.from)}${reason ? `: ${reason}` : ""}` };
    }
    default:
      return { label, text: str(p.message) || str(p.title) };
  }
}
