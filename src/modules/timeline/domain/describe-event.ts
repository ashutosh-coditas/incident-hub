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
    case "role_change": {
      const name = str(p.name) || "Someone";
      switch (str(p.action)) {
        case "added":
          return { label, text: `${name} added as ${str(p.role)}` };
        case "joined":
          return { label, text: `${name} joined as ${str(p.role)}` };
        case "removed":
          return { label, text: `${name} removed` };
        case "left":
          return { label, text: `${name} left` };
        case "handover":
          return {
            label,
            text: `${name} is now commander${p.addedToIncident ? " (added to the incident)" : ""}`,
          };
        default:
          return { label, text: str(p.message) };
      }
    }
    default:
      return { label, text: str(p.message) || str(p.title) };
  }
}
