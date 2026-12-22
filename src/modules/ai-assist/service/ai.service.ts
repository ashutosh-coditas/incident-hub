import { getEnv } from "@/shared/config/env";
import { requireCan, type PublicUser } from "@/modules/identity";
import { getIncident, getIncidentContext } from "@/modules/incidents";
import { getPostmortem, type PostmortemSections } from "@/modules/postmortem";
import { describeEvent, listEvents } from "@/modules/timeline";
import { AppError } from "@/shared/lib/errors";
import { createRateLimiter } from "@/shared/lib/rate-limit";
import { fallbackSummary } from "../domain/fallback";
import { mergeSections } from "../domain/parse-output";
import { selectProvider } from "../domain/select-provider";
import type { AiProvider, DraftSource, TimelineFacts } from "../domain/types";
import { withFallback } from "../domain/with-fallback";
import { createOpenAiProvider } from "./openai.provider";

/** Event types that carry facts about the incident itself (no people, no internal chatter). */
const FACT_EVENTS = new Set([
  "incident_declared",
  "status_change",
  "severity_change",
  "update",
  "note",
  "resolved",
  "reopened",
  "closed",
]);

const limiter = createRateLimiter({ limit: 10, windowMs: 60_000 });

function currentProvider(): AiProvider | null {
  const env = getEnv();
  return selectProvider(
    {
      provider: env.AI_PROVIDER,
      apiKey: env.AI_API_KEY,
      model: env.AI_MODEL,
      baseUrl: env.AI_BASE_URL,
    },
    { openai: createOpenAiProvider },
  );
}

async function loadFacts(user: PublicUser, key: string): Promise<TimelineFacts> {
  const { incident } = await getIncident(user, key);
  const { events } = await listEvents(incident.id);
  return {
    key: incident.key,
    title: incident.title,
    severity: incident.severity,
    status: incident.status,
    services: incident.services.map((service) => service.name),
    declaredAt: incident.declaredAt,
    resolvedAt: incident.resolvedAt,
    resolutionSummary: incident.resolutionSummary,
    entries: events
      .filter((event) => FACT_EVENTS.has(event.type))
      .map((event) => {
        const { label, text } = describeEvent(event);
        return { at: event.createdAt, label, text };
      }),
  };
}

function throttle(user: PublicUser) {
  if (!limiter.allow(user.id)) {
    throw new AppError("RATE_LIMITED", "Too many AI requests. Wait a minute and try again.");
  }
}

export interface GeneratedSummary {
  text: string;
  source: DraftSource;
  note: string | null;
}

export interface GeneratedPostmortem {
  sections: PostmortemSections;
  source: DraftSource;
  note: string | null;
}

/** Plain-language summary of the incident for stakeholders. Never saved; the user copies or edits it. */
export async function generateSummary(user: PublicUser, key: string): Promise<GeneratedSummary> {
  const context = await getIncidentContext(user, key);
  requireCan(user, "timeline.post", context.permissionContext);
  throttle(user);

  const facts = await loadFacts(user, key);
  const provider = currentProvider();
  const result = await withFallback(
    provider ? (signal) => provider.summarize(facts, signal) : null,
    () => fallbackSummary(facts),
  );
  return { text: result.value, source: result.source, note: result.note };
}

/** Postmortem sections drafted from the timeline. Never saved; the editor shows them for review. */
export async function generatePostmortemDraft(
  user: PublicUser,
  key: string,
): Promise<GeneratedPostmortem> {
  const context = await getIncidentContext(user, key);
  requireCan(user, "postmortem.edit", context.permissionContext);
  const view = await getPostmortem(user, key);
  if (!view.available || !view.draft) {
    throw new AppError("VALIDATION", "A postmortem can be drafted once the incident is resolved.");
  }
  throttle(user);

  const base = view.draft;
  const facts = await loadFacts(user, key);
  const provider = currentProvider();
  const result = await withFallback(
    provider ? (signal) => provider.draftPostmortem(facts, signal) : null,
    () => base,
  );
  return {
    sections: result.source === "ai" ? mergeSections(result.value, base) : result.value,
    source: result.source,
    note: result.note,
  };
}
