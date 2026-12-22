import type { PostmortemSections } from "./postmortem-builder";

export interface ExportEvent {
  time: string; // ISO
  label: string;
  actor: string;
  text: string;
}

export interface ExportInput {
  key: string;
  title: string;
  severity: number;
  status: string;
  services: string[];
  declaredAt: string;
  resolvedAt: string | null;
  sections: PostmortemSections;
  events: ExportEvent[];
}

/** Neutralise raw HTML in user text so the exported file stays inert when rendered. */
export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

const oneLine = (text: string) =>
  escapeHtml(text)
    .replace(/\s*\n\s*/g, " ")
    .replace(/\|/g, "\\|");

function section(heading: string, body: string): string {
  return `## ${heading}\n\n${body.trim() ? escapeHtml(body.trim()) : "_Not filled in._"}\n`;
}

export function renderPostmortemMarkdown(input: ExportInput): string {
  const { sections } = input;
  const lines: string[] = [
    `# Postmortem: ${input.key} ${escapeHtml(input.title)}`,
    "",
    `- **Severity:** SEV${input.severity}`,
    `- **Status:** ${input.status}`,
    `- **Services:** ${input.services.map(escapeHtml).join(", ") || "n/a"}`,
    `- **Declared:** ${input.declaredAt}`,
    `- **Resolved:** ${input.resolvedAt ?? "not resolved"}`,
    "",
    section("Summary", sections.summary),
    section("Impact", sections.impact),
    section("Root cause", sections.rootCause),
    section("What went well", sections.wentWell),
    section("What went badly", sections.wentBadly),
    section("Follow-ups", sections.followUps),
    "## Timeline",
    "",
  ];

  if (input.events.length === 0) {
    lines.push("_No events recorded._", "");
  } else {
    lines.push("| Time (UTC) | Event | By | Details |", "|---|---|---|---|");
    for (const event of input.events) {
      lines.push(
        `| ${event.time.slice(0, 19).replace("T", " ")} | ${oneLine(event.label)} | ${oneLine(event.actor)} | ${oneLine(event.text)} |`,
      );
    }
    lines.push("");
  }
  return lines.join("\n");
}
