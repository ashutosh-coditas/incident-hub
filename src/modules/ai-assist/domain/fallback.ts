import { formatDuration } from "@/shared/lib/time";
import type { TimelineFacts } from "./types";

const STATUS_TEXT: Record<string, string> = {
  investigating: "The team is investigating the cause.",
  identified: "The cause has been identified and the team is working on a fix.",
  monitoring: "A fix is in place and the team is monitoring it.",
  resolved: "The problem is resolved.",
  closed: "The problem is resolved and the incident is closed.",
};

const IMPACT_TEXT: Record<number, string> = {
  1: "critical",
  2: "major",
  3: "minor",
  4: "low",
};

/**
 * Deterministic stakeholder summary built only from facts. Used when no AI key is configured or the
 * provider fails, so the feature always gives something useful.
 */
export function fallbackSummary(facts: TimelineFacts): string {
  const services = facts.services.length ? facts.services.join(", ") : "one or more services";
  const impact = IMPACT_TEXT[facts.severity] ?? "unknown";
  const updates = facts.entries.filter((entry) => entry.label === "Update");
  const latest = updates[updates.length - 1];
  const declared = new Date(facts.declaredAt);
  const end = facts.resolvedAt ? new Date(facts.resolvedAt) : null;

  const lines = [
    `${facts.key}: ${facts.title}.`,
    `This has a ${impact} impact on ${services}.`,
    STATUS_TEXT[facts.status] ?? `Current status: ${facts.status}.`,
    end
      ? `It was declared at ${facts.declaredAt.slice(11, 16)} UTC and resolved after ${formatDuration(end.getTime() - declared.getTime())}.`
      : `It was declared at ${facts.declaredAt.slice(11, 16)} UTC.`,
  ];
  if (latest) lines.push(`Latest update: ${latest.text}`);
  else lines.push("No status update has been posted yet.");
  return lines.join(" ");
}
