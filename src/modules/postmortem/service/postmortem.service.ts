import { listIncidentActions } from "@/modules/actions";
import { requireCan, type PublicUser } from "@/modules/identity";
import { getIncident, getIncidentContext } from "@/modules/incidents";
import { describeEvent, listEvents, recordEvent } from "@/modules/timeline";
import { db } from "@/shared/lib/db";
import { AppError } from "@/shared/lib/errors";
import { renderPostmortemMarkdown } from "../domain/markdown-export";
import {
  buildPostmortemDraft,
  isPostmortemAvailable,
  type PostmortemSections,
} from "../domain/postmortem-builder";
import type { SavePostmortemInput } from "../schemas/postmortem.schema";

export interface PostmortemView {
  incident: { key: string; title: string; status: string };
  /** The incident is resolved/closed, so a postmortem can exist. */
  available: boolean;
  /** The signed-in user may edit it. */
  editable: boolean;
  /** Saved content, or null when nothing has been saved yet. */
  saved: (PostmortemSections & { aiGenerated: boolean; updatedAt: string }) | null;
  skippedReason: string | null;
  /** Fresh pre-fill built from the timeline (only when available). */
  draft: PostmortemSections | null;
}

async function loadDraft(user: PublicUser, key: string) {
  const { incident } = await getIncident(user, key);
  const [{ events }, actions] = await Promise.all([
    listEvents(incident.id),
    listIncidentActions(key, user),
  ]);
  const draft = buildPostmortemDraft({
    key: incident.key,
    title: incident.title,
    severity: incident.severity,
    services: incident.services.map((service) => service.name),
    declaredAt: new Date(incident.declaredAt),
    resolvedAt: incident.resolvedAt ? new Date(incident.resolvedAt) : null,
    resolutionSummary: incident.resolutionSummary,
    events,
    followUps: actions
      .filter((action) => action.kind === "follow_up")
      .map((action) => ({ title: action.title, status: action.status })),
  });
  return { incident, events, draft };
}

export async function getPostmortem(user: PublicUser, key: string): Promise<PostmortemView> {
  const context = await getIncidentContext(user, key);
  const available = isPostmortemAvailable(context.status);
  const row = await db.postmortem.findUnique({ where: { incidentId: context.id } });

  const hasContent = row !== null && row.summary.trim().length > 0;
  const draft = available ? (await loadDraft(user, key)).draft : null;

  return {
    incident: { key: context.key, title: context.title, status: context.status },
    available,
    editable: available && can(user, context),
    saved: hasContent
      ? {
          summary: row.summary,
          impact: row.impact,
          rootCause: row.rootCause,
          wentWell: row.wentWell,
          wentBadly: row.wentBadly,
          followUps: row.followUps,
          aiGenerated: row.aiGenerated,
          updatedAt: row.updatedAt.toISOString(),
        }
      : null,
    skippedReason: row?.skippedReason ?? null,
    draft,
  };
}

function can(user: PublicUser, context: Awaited<ReturnType<typeof getIncidentContext>>): boolean {
  try {
    requireCan(user, "postmortem.edit", context.permissionContext);
    return true;
  } catch {
    return false;
  }
}

/** Create or update the postmortem. One per incident; saving clears any earlier "skipped" reason. */
export async function savePostmortem(
  user: PublicUser,
  key: string,
  input: SavePostmortemInput,
): Promise<void> {
  const context = await getIncidentContext(user, key);
  requireCan(user, "postmortem.edit", context.permissionContext);
  if (!isPostmortemAvailable(context.status)) {
    throw new AppError("VALIDATION", "A postmortem can be written once the incident is resolved.");
  }

  await db.$transaction(async (tx) => {
    const existing = await tx.postmortem.findUnique({ where: { incidentId: context.id } });
    const hadContent = existing !== null && existing.summary.trim().length > 0;
    const data = { ...input, aiGenerated: false, skippedReason: null };
    await tx.postmortem.upsert({
      where: { incidentId: context.id },
      create: { incidentId: context.id, ...data },
      update: data,
    });
    await recordEvent(tx, {
      incidentId: context.id,
      type: "postmortem_event",
      actorId: user.id,
      payload: {
        action: hadContent ? "updated" : "created",
        message: hadContent ? "Postmortem updated" : "Postmortem created",
      },
    });
  });
}

export async function exportPostmortemMarkdown(
  user: PublicUser,
  key: string,
): Promise<{ filename: string; markdown: string }> {
  const view = await getPostmortem(user, key);
  if (!view.saved) throw new AppError("NOT_FOUND", "No postmortem has been written yet");

  const { incident, events } = await loadDraft(user, key);
  const markdown = renderPostmortemMarkdown({
    key: incident.key,
    title: incident.title,
    severity: incident.severity,
    status: incident.status,
    services: incident.services.map((service) => service.name),
    declaredAt: incident.declaredAt,
    resolvedAt: incident.resolvedAt,
    sections: view.saved,
    events: events.map((event) => {
      const { label, text } = describeEvent(event);
      return { time: event.createdAt, label, actor: event.actor?.name ?? "System", text };
    }),
  });
  return { filename: `${incident.key}-postmortem.md`, markdown };
}
