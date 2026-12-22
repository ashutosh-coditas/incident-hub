import type { Prisma } from "@/generated/prisma/client";
import { can, requireCan, type PublicUser } from "@/modules/identity";
import { formatIncidentKey, getIncidentContext } from "@/modules/incidents";
import { recordEvent } from "@/modules/timeline";
import { db } from "@/shared/lib/db";
import { AppError } from "@/shared/lib/errors";
import {
  checkActionStatusChange,
  checkDueDate,
  type ActionStatus,
  type Check,
} from "../domain/action-status";
import type { CreateActionInput, UpdateActionInput } from "../schemas/action.schema";

const actionInclude = {
  owner: { select: { id: true, name: true } },
  incident: { select: { id: true, number: true, title: true, status: true } },
} satisfies Prisma.ActionItemInclude;

type ActionRow = Prisma.ActionItemGetPayload<{ include: typeof actionInclude }>;

export interface ActionDto {
  id: string;
  incidentKey: string;
  incidentTitle: string;
  title: string;
  owner: { id: string; name: string };
  kind: "mitigation" | "follow_up";
  status: ActionStatus;
  dueAt: string | null;
  dropReason: string | null;
  createdAt: string;
  completedAt: string | null;
  version: number;
}

function toDto(row: ActionRow): ActionDto {
  return {
    id: row.id,
    incidentKey: formatIncidentKey(row.incident.number),
    incidentTitle: row.incident.title,
    title: row.title,
    owner: row.owner,
    kind: row.kind,
    status: row.status,
    dueAt: row.dueAt ? row.dueAt.toISOString() : null,
    dropReason: row.dropReason,
    createdAt: row.createdAt.toISOString(),
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    version: row.version,
  };
}

function assertOk(check: Check): void {
  if (!check.ok) throw new AppError("VALIDATION", check.reason, { _: check.reason });
}

const ORDER: Prisma.ActionItemOrderByWithRelationInput[] = [
  { dueAt: { sort: "asc", nulls: "last" } },
  { createdAt: "asc" },
];

export async function listIncidentActions(key: string, user: PublicUser): Promise<ActionDto[]> {
  const context = await getIncidentContext(user, key);
  const rows = await db.actionItem.findMany({
    where: { incidentId: context.id },
    include: actionInclude,
    orderBy: ORDER,
  });
  // Unfinished first, then finished, keeping due-date order inside each group.
  const open = rows.filter((row) => row.status === "open" || row.status === "in_progress");
  const finished = rows.filter((row) => row.status === "done" || row.status === "dropped");
  return [...open, ...finished].map(toDto);
}

/** The signed-in user's unfinished actions across all incidents, most urgent first. */
export async function listMyActions(user: PublicUser): Promise<ActionDto[]> {
  const rows = await db.actionItem.findMany({
    where: { ownerId: user.id, status: { in: ["open", "in_progress"] } },
    include: actionInclude,
    orderBy: ORDER,
  });
  return rows.map(toDto);
}

export async function createAction(
  user: PublicUser,
  key: string,
  input: CreateActionInput,
): Promise<ActionDto> {
  const context = await getIncidentContext(user, key);
  requireCan(user, "actions.create", context.permissionContext);

  const now = new Date();
  const dueAt = input.dueAt ? new Date(input.dueAt) : null;
  const due = checkDueDate(dueAt, now);
  if (!due.ok) throw new AppError("VALIDATION", due.reason, { dueAt: due.reason });

  const created = await db.$transaction(async (tx) => {
    const owner = await tx.user.findUnique({ where: { id: input.ownerId } });
    if (!owner || !owner.active || owner.role === "viewer") {
      throw new AppError("VALIDATION", "Choose an active team member as the owner", {
        ownerId: "Choose an active team member",
      });
    }
    const action = await tx.actionItem.create({
      data: {
        incidentId: context.id,
        title: input.title,
        ownerId: owner.id,
        createdById: user.id,
        kind: input.kind,
        dueAt,
      },
      include: actionInclude,
    });
    await recordEvent(tx, {
      incidentId: context.id,
      type: "action_created",
      actorId: user.id,
      payload: {
        actionId: action.id,
        title: action.title,
        owner: owner.name,
        kind: action.kind,
        dueAt: dueAt ? dueAt.toISOString() : null,
        message: `${action.title} (owner: ${owner.name})`,
      },
    });
    return action;
  });
  return toDto(created);
}

export async function updateAction(
  user: PublicUser,
  actionId: string,
  input: UpdateActionInput,
): Promise<ActionDto> {
  const found = await db.actionItem.findUnique({ where: { id: actionId }, include: actionInclude });
  if (!found) throw new AppError("NOT_FOUND", "Action not found");

  const key = formatIncidentKey(found.incident.number);
  const context = await getIncidentContext(user, key);
  const ctx = { ...context.permissionContext, isOwner: found.ownerId === user.id };
  requireCan(user, "actions.update", ctx);

  const reassigning = input.ownerId !== undefined && input.ownerId !== found.ownerId;
  if (reassigning && !can(user.role, "participants.manage", ctx)) {
    throw new AppError("FORBIDDEN", "Only the commander can reassign an action");
  }

  const updated = await db.$transaction(async (tx) => {
    const row = await tx.actionItem.findUnique({ where: { id: actionId }, include: actionInclude });
    if (!row) throw new AppError("NOT_FOUND", "Action not found");
    const conflict = new AppError(
      "CONFLICT",
      "This action was changed by someone else. Refresh and try again.",
    );
    if (input.version !== undefined && input.version !== row.version) throw conflict;

    const data: Prisma.ActionItemUncheckedUpdateManyInput = {};
    const changes: Record<string, string> = {};
    let eventType: "action_updated" | "action_completed" | "action_dropped" = "action_updated";

    if (input.title !== undefined && input.title !== row.title) {
      data.title = input.title;
      changes.title = input.title;
    }
    if (input.dueAt !== undefined) {
      const dueAt = input.dueAt ? new Date(input.dueAt) : null;
      if ((dueAt?.getTime() ?? null) !== (row.dueAt?.getTime() ?? null)) {
        const due = checkDueDate(dueAt, new Date());
        if (!due.ok) throw new AppError("VALIDATION", due.reason, { dueAt: due.reason });
        data.dueAt = dueAt;
        changes.dueAt = dueAt ? dueAt.toISOString() : "none";
      }
    }
    if (reassigning && input.ownerId) {
      const owner = await tx.user.findUnique({ where: { id: input.ownerId } });
      if (!owner || !owner.active || owner.role === "viewer") {
        throw new AppError("VALIDATION", "Choose an active team member as the owner", {
          ownerId: "Choose an active team member",
        });
      }
      data.ownerId = owner.id;
      changes.owner = owner.name;
    }
    if (input.status !== undefined && input.status !== row.status) {
      assertOk(checkActionStatusChange(row.status, input.status, input.dropReason));
      data.status = input.status;
      changes.status = input.status;
      if (input.status === "done") {
        data.completedAt = new Date();
        eventType = "action_completed";
      } else if (input.status === "dropped") {
        data.dropReason = input.dropReason;
        eventType = "action_dropped";
      } else {
        data.completedAt = null;
        data.dropReason = null;
      }
    } else if (input.status !== undefined) {
      assertOk(checkActionStatusChange(row.status, input.status, input.dropReason));
    }

    if (Object.keys(changes).length === 0) throw new AppError("VALIDATION", "Nothing to change.");

    const result = await tx.actionItem.updateMany({
      where: { id: row.id, version: row.version },
      data: { ...data, version: { increment: 1 } },
    });
    if (result.count === 0) throw conflict;

    const title = input.title ?? row.title;
    const message =
      eventType === "action_completed"
        ? `Done: ${title}`
        : eventType === "action_dropped"
          ? `Dropped: ${title} (${input.dropReason})`
          : `${title}: ${Object.entries(changes)
              .map(([name, value]) => `${name} → ${value.replace("_", " ")}`)
              .join(", ")}`;
    await recordEvent(tx, {
      incidentId: row.incidentId,
      type: eventType,
      actorId: user.id,
      payload: { actionId: row.id, title, changes, message },
    });

    return tx.actionItem.findUniqueOrThrow({ where: { id: row.id }, include: actionInclude });
  });
  return toDto(updated);
}
