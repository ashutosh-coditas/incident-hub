import type { IncidentStatus } from "@/shared/config/design-tokens";

/** Plain-language wording for people who are not on the engineering team. */
export const STATUS_PLAIN: Record<IncidentStatus, { headline: string; detail: string }> = {
  investigating: {
    headline: "We are investigating",
    detail: "The team is looking into the problem. The cause is not known yet.",
  },
  identified: {
    headline: "We found the cause",
    detail: "The team knows what is wrong and is working on a fix.",
  },
  monitoring: {
    headline: "A fix is in place",
    detail: "The team applied a fix and is watching to make sure it holds.",
  },
  resolved: {
    headline: "Resolved",
    detail: "The problem is fixed. The team may still follow up to prevent a repeat.",
  },
  closed: {
    headline: "Resolved",
    detail: "The problem is fixed and the incident is closed.",
  },
};

const IMPACT: Record<number, string> = {
  1: "Critical impact: a major outage or serious customer impact",
  2: "Major impact: an important feature is badly degraded",
  3: "Minor impact: a limited problem with a workaround",
  4: "Low impact: a small issue with little customer effect",
};

export function describeImpact(severity: number): string {
  return IMPACT[severity] ?? "Impact is being assessed";
}

export function describeStatus(status: IncidentStatus) {
  return STATUS_PLAIN[status];
}
