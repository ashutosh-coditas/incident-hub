import type { PostmortemSections } from "@/modules/postmortem";

/** The only data an AI provider ever sees: incident facts and timeline text (no people, no emails). */
export interface TimelineFacts {
  key: string;
  title: string;
  severity: number;
  status: string;
  services: string[];
  declaredAt: string;
  resolvedAt: string | null;
  resolutionSummary: string | null;
  entries: { at: string; label: string; text: string }[];
}

export interface AiProvider {
  readonly name: string;
  summarize(facts: TimelineFacts, signal: AbortSignal): Promise<string>;
  draftPostmortem(facts: TimelineFacts, signal: AbortSignal): Promise<PostmortemSections>;
}

/** Where the text came from, so the UI can label it honestly. */
export type DraftSource = "ai" | "fallback";

export interface Generated<T> {
  value: T;
  source: DraftSource;
  /** Short, user-safe reason when the fallback was used. Never contains secrets. */
  note: string | null;
}
