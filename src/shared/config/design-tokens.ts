/**
 * Design tokens for severity and status. Colours come from CSS variables in
 * `globals.css`; every value also carries a text label so colour is never the
 * only signal. Class names are written out in full so Tailwind can detect them.
 */

export const SEVERITIES = {
  1: {
    label: "SEV1",
    name: "Critical",
    updateEveryMinutes: 15,
    badge: "border-sev-1/40 bg-sev-1/15 text-sev-1",
  },
  2: {
    label: "SEV2",
    name: "Major",
    updateEveryMinutes: 30,
    badge: "border-sev-2/40 bg-sev-2/15 text-sev-2",
  },
  3: {
    label: "SEV3",
    name: "Minor",
    updateEveryMinutes: 60,
    badge: "border-sev-3/40 bg-sev-3/15 text-sev-3",
  },
  4: {
    label: "SEV4",
    name: "Low",
    updateEveryMinutes: null,
    badge: "border-sev-4/40 bg-sev-4/15 text-sev-4",
  },
} as const;

export type Severity = keyof typeof SEVERITIES;

export const STATUSES = {
  investigating: {
    label: "Investigating",
    badge: "border-st-investigating/40 bg-st-investigating/15 text-st-investigating",
  },
  identified: {
    label: "Identified",
    badge: "border-st-identified/40 bg-st-identified/15 text-st-identified",
  },
  monitoring: {
    label: "Monitoring",
    badge: "border-st-monitoring/40 bg-st-monitoring/15 text-st-monitoring",
  },
  resolved: {
    label: "Resolved",
    badge: "border-st-resolved/40 bg-st-resolved/15 text-st-resolved",
  },
  closed: {
    label: "Closed",
    badge: "border-st-closed/40 bg-st-closed/15 text-st-closed",
  },
} as const;

export type IncidentStatus = keyof typeof STATUSES;
