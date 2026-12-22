import { formatDuration } from "@/shared/lib/time";

export interface PostmortemSections {
  summary: string;
  impact: string;
  rootCause: string;
  wentWell: string;
  wentBadly: string;
  followUps: string;
}

export const EMPTY_SECTIONS: PostmortemSections = {
  summary: "",
  impact: "",
  rootCause: "",
  wentWell: "",
  wentBadly: "",
  followUps: "",
};

export interface BuilderInput {
  key: string;
  title: string;
  severity: number;
  services: string[];
  declaredAt: Date;
  resolvedAt: Date | null;
  resolutionSummary: string | null;
  events: { type: string; payload: Record<string, unknown> }[];
  followUps: { title: string; status: string }[];
}

/**
 * Pre-fill a blameless postmortem from facts we already know. Writes about systems and process,
 * never people. Root cause and the went-well/badly sections are left for humans.
 */
export function buildPostmortemDraft(input: BuilderInput): PostmortemSections {
  const services = input.services.length ? input.services.join(", ") : "an unspecified service";
  const duration = input.resolvedAt
    ? formatDuration(input.resolvedAt.getTime() - input.declaredAt.getTime())
    : null;

  const severities = [input.severity];
  for (const event of input.events) {
    if (event.type === "severity_change") {
      for (const value of [event.payload.from, event.payload.to]) {
        if (typeof value === "number") severities.push(value);
      }
    }
  }
  const peak = Math.min(...severities);
  const updates = input.events.filter((event) => event.type === "update").length;

  const summary = [
    `${input.key} ("${input.title}") affected ${services}.`,
    `It was declared on ${input.declaredAt.toISOString().slice(0, 16).replace("T", " ")} UTC` +
      (duration ? ` and resolved after ${duration}.` : " and is not resolved yet."),
    input.resolutionSummary ? `Resolution: ${input.resolutionSummary}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const impact = [
    `- Services affected: ${services}`,
    `- Severity: SEV${input.severity}${peak < input.severity ? ` (peaked at SEV${peak})` : ""}`,
    duration ? `- Time to resolve: ${duration}` : "- Time to resolve: not resolved yet",
    `- Status updates sent: ${updates}`,
  ].join("\n");

  const followUps = input.followUps
    .filter((item) => item.status !== "dropped")
    .map((item) => `- [${item.status === "done" ? "x" : " "}] ${item.title}`)
    .join("\n");

  return { ...EMPTY_SECTIONS, summary, impact, followUps };
}

/** A postmortem can be written once the incident is resolved (and stays editable after close). */
export function isPostmortemAvailable(status: string): boolean {
  return status === "resolved" || status === "closed";
}
