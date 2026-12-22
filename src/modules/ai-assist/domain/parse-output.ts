import { z } from "zod";
import type { PostmortemSections } from "@/modules/postmortem";

const MAX_SECTION = 8000;
const MAX_SUMMARY = 2000;

/** Clean plain text from a model: strips code fences, trims and caps the length. */
export function cleanText(raw: string, max = MAX_SUMMARY): string | null {
  const text = raw
    .replace(/^```[a-z]*\n?/i, "")
    .replace(/```\s*$/, "")
    .trim();
  return text ? text.slice(0, max) : null;
}

const sectionsSchema = z.object({
  summary: z.string(),
  impact: z.string(),
  rootCause: z.string(),
  wentWell: z.string(),
  wentBadly: z.string(),
  followUps: z.string(),
});

/** Parses the model's JSON reply into postmortem sections; null when it is not usable. */
export function parseSections(raw: string): PostmortemSections | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    const parsed = sectionsSchema.safeParse(JSON.parse(raw.slice(start, end + 1)));
    if (!parsed.success) return null;
    const out = { ...parsed.data };
    for (const key of Object.keys(out) as (keyof PostmortemSections)[]) {
      out[key] = out[key].trim().slice(0, MAX_SECTION);
    }
    return out.summary.length >= 10 ? out : null;
  } catch {
    return null;
  }
}

/** Keep the AI's text, but fill any empty section from the deterministic draft. */
export function mergeSections(
  ai: PostmortemSections,
  base: PostmortemSections,
): PostmortemSections {
  const merged = { ...ai };
  for (const key of Object.keys(merged) as (keyof PostmortemSections)[]) {
    if (!merged[key].trim()) merged[key] = base[key];
  }
  return merged;
}
