import type { Prisma } from "@/generated/prisma/client";
import { can, requireCan, type PermissionContext, type PublicUser } from "@/modules/identity";
import { findActiveServiceIds } from "@/modules/services";
import { computeNextDue, recordEvent } from "@/modules/timeline";
import type { IncidentStatus } from "@/shared/config/design-tokens";
import { db } from "@/shared/lib/db";
import { AppError } from "@/shared/lib/errors";
import { formatIncidentKey, parseIncidentKey, parseKeyQuery } from "../domain/incident-key";
import {
  REOPEN_STATUS,
  checkClose,
  checkReopen,
  checkResolve,
  checkStatusChange,
  isActiveStatus,
  type Check,
} from "../domain/incident-state-machine";
import type {
  ChangeIncidentInput,
  CloseIncidentInput,
  DeclareIncidentInput,
  ListIncidentsQuery,
  ReopenIncidentInput,
  ResolveIncidentInput,
} from "../schemas/incident.schema";
import type { MessageInput } from "@/modules/timeline";

type Tx = Prisma.TransactionClient;

const incidentInclude = {
  services: { include: { service: { select: { id: true, name: true } } } },
  participants: {
    where: { leftAt: null },
    include: { user: { select: { id: true, name: true } } },
  },
  declaredBy: { select: { id: true, name: true } },
  postmortem: { select: { id: true, skippedReason: true } },
} satisfies Prisma.IncidentInclude;

type IncidentRow = Prisma.IncidentGetPayload<{ include: typeof incidentInclude }>;

export interface IncidentSummary {
  id: string;
  key: string;
  title: string;
  severity: number;
  status: IncidentStatus;
  declaredAt: string;
  resolvedAt: string | null;
  lastUpdateAt: string | null;
  nextUpdateDueAt: string | null;
  services: { id: string; name: string }[];
  commander: { id: string; name: string } | null;
}

export interface IncidentDetail extends IncidentSummary {
  description: string | null;
  declaredBy: { id: string; name: string };
  closedAt: string | null;
  resolutionSummary: string | null;
  version: number;
  participants: { userId: string; name: string; role: string }[];
  hasPostmortem: boolean;
  postmortemSkippedReason: string | null;
}

/** What the signed-in user can do on one incident (computed server-side, used by the UI to show controls). */
export interface IncidentPermissions {
  post: boolean;
  change: boolean;
  resolve: boolean;
  close: boolean;
  reopen: boolean;
  manageParticipants: boolean;
  join: boolean;
  createAction: boolean;
  /** Commander or admin of this incident (regardless of status). */
  lead: boolean;
  editPostmortem: boolean;
}

const iso = (date: Date | null) => (date ? date.toISOString() : null);

function toSummary(row: IncidentRow): IncidentSummary {
  const commander = row.participants.find((p) => p.role === "commander");
  return {
    id: row.id,
    key: formatIncidentKey(row.number),
    title: row.title,
    severity: row.severity,
    status: row.status,
    declaredAt: row.declaredAt.toISOString(),
    resolvedAt: iso(row.resolvedAt),
    lastUpdateAt: iso(row.lastUpdateAt),
    nextUpdateDueAt: iso(row.nextUpdateDueAt),
    services: row.services.map((link) => link.service),
    commander: commander ? commander.user : null,
  };
}

function toDetail(row: IncidentRow): IncidentDetail {
  return {
    ...toSummary(row),
    description: row.description,
    declaredBy: row.declaredBy,
    resolvedAt: iso(row.resolvedAt),
    closedAt: iso(row.closedAt),
    resolutionSummary: row.resolutionSummary,
    version: row.version,
    participants: row.participants.map((p) => ({
      userId: p.userId,
      name: p.user.name,
      role: p.role,
    })),
    hasPostmortem: row.postmortem !== null,
    postmortemSkippedReason: row.postmortem?.skippedReason ?? null,
  };
}

function accessFor(row: IncidentRow, user: PublicUser): PermissionContext {
  const mine = row.participants.find((p) => p.userId === user.id);
  return { isCommander: mine?.role === "commander", isParticipant: Boolean(mine) };
}

function permissionsFor(row: IncidentRow, user: PublicUser): IncidentPermissions {
  const ctx = accessFor(row, user);
  const open = row.status !== "closed";
  return {
    post: open && can(user.role, "timeline.post", ctx),
    change:
      row.status !== "closed" &&
      row.status !== "resolved" &&
      can(user.role, "incident.change", ctx),
    resolve: isActiveStatus(row.status) && can(user.role, "incident.resolve", ctx),
    close: row.status === "resolved" && can(user.role, "incident.close", ctx),
    reopen:
      (row.status === "resolved" && can(user.role, "incident.reopenResolved", ctx)) ||
      (row.status === "closed" && can(user.role, "incident.reopenClosed", ctx)),
    manageParticipants: open && can(user.role, "participants.manage", ctx),
    join: open && !ctx.isParticipant && can(user.role, "incident.join", ctx),
    createAction: can(user.role, "actions.create", ctx),
    lead: can(user.role, "participants.manage", ctx),
    editPostmortem:
      (row.status === "resolved" || row.status === "closed") &&
      can(user.role, "postmortem.edit", ctx),
  };
}

/** Minimal incident facts + what `user` is in it. Used by coordination, actions and postmortem. */
export interface IncidentContext {
  id: string;
  key: string;
  title: string;
  status: IncidentStatus;
  severity: number;
  permissionContext: PermissionContext;
}

export async function getIncidentContext(user: PublicUser, key: string): Promise<IncidentContext> {
  const row = await loadByKey(db, key);
  return {
    id: row.id,
    key: formatIncidentKey(row.number),
    title: row.title,
    status: row.status,
    severity: row.severity,
    permissionContext: accessFor(row, user),
  };
}

async function loadByKey(client: Tx | typeof db, key: string): Promise<IncidentRow> {
  const number = parseIncidentKey(key);
  if (number === null) throw new AppError("NOT_FOUND", "Incident not found");
  const row = await client.incident.findUnique({ where: { number }, include: incidentInclude });
  if (!row) throw new AppError("NOT_FOUND", "Incident not found");
  return row;
}

function assertOk(check: Check): void {
  if (!check.ok) throw new AppError("VALIDATION", check.reason);
}

/** Optimistic concurrency: the update only applies if nobody changed the row since we read it. */
async function updateWithVersion(
  tx: Tx,
  row: IncidentRow,
  data: Prisma.IncidentUncheckedUpdateManyInput,
  expectedVersion?: number,
): Promise<void> {
  const conflict = new AppError(
    "CONFLICT",
    "This incident was changed by someone else. Refresh and try again.",
  );
  if (expectedVersion !== undefined && expectedVersion !== row.version) throw conflict;
  const result = await tx.incident.updateMany({
    where: { id: row.id, version: row.version },
    data: { ...data, version: { increment: 1 } },
  });
  if (result.count === 0) throw conflict;
}

/** `%` and `_` are LIKE wildcards; search for them literally. */
function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, "\\$&");
}

// --- Queries -------------------------------------------------------------------------------

export async function listIncidents(query: ListIncidentsQuery): Promise<IncidentSummary[]> {
  const where: Prisma.IncidentWhereInput = {};
  if (query.status === "active")
    where.status = { in: ["investigating", "identified", "monitoring"] };
  else if (query.status !== "all") where.status = query.status;
  if (query.severity) where.severity = query.severity;
  if (query.serviceId) where.services = { some: { serviceId: query.serviceId } };
  if (query.q) {
    // Prisma parameterises every value, so the search text is never interpreted as SQL.
    const number = parseKeyQuery(query.q);
    where.OR = [
      { title: { contains: escapeLike(query.q), mode: "insensitive" } },
      ...(number !== null ? [{ number }] : []),
    ];
  }

  const rows = await db.incident.findMany({
    where,
    include: incidentInclude,
    orderBy:
      query.sort === "newest"
        ? [{ declaredAt: "desc" }]
        : [{ severity: "asc" }, { declaredAt: "desc" }],
    take: 200,
  });
  return rows.map(toSummary);
}

export async function getIncident(
  user: PublicUser,
  key: string,
): Promise<{ incident: IncidentDetail; permissions: IncidentPermissions }> {
  const row = await loadByKey(db, key);
  return { incident: toDetail(row), permissions: permissionsFor(row, user) };
}

/** Minimal lookup used by the timeline polling endpoint. */
export async function getIncidentId(key: string): Promise<string> {
  const number = parseIncidentKey(key);
  const row =
    number === null
      ? null
      : await db.incident.findUnique({ where: { number }, select: { id: true } });
  if (!row) throw new AppError("NOT_FOUND", "Incident not found");
  return row.id;
}

// --- Commands ------------------------------------------------------------------------------

export async function declareIncident(
  user: PublicUser,
  input: DeclareIncidentInput,
): Promise<IncidentDetail> {
  requireCan(user, "incident.declare");

  const serviceIds = [...new Set(input.serviceIds)];
  const valid = await findActiveServiceIds(serviceIds);
  if (valid.length !== serviceIds.length) {
    throw new AppError("VALIDATION", "One or more services are unavailable", {
      serviceIds: "Pick services from the list",
    });
  }

  const now = new Date();
  const created = await db.$transaction(async (tx) => {
    const incident = await tx.incident.create({
      data: {
        title: input.title,
        description: input.description || null,
        severity: input.severity,
        declaredById: user.id,
        declaredAt: now,
        nextUpdateDueAt: computeNextDue(input.severity, now),
        services: { create: serviceIds.map((serviceId) => ({ serviceId })) },
        participants: { create: { userId: user.id, role: "commander", joinedAt: now } },
      },
    });
    await recordEvent(tx, {
      incidentId: incident.id,
      type: "incident_declared",
      actorId: user.id,
      payload: { title: input.title, severity: input.severity, serviceIds },
    });
    return incident;
  });

  return toDetail(await loadByKey(db, formatIncidentKey(created.number)));
}

export async function changeIncident(
  user: PublicUser,
  key: string,
  input: ChangeIncidentInput,
): Promise<IncidentDetail> {
  await db.$transaction(async (tx) => {
    const row = await loadByKey(tx, key);
    requireCan(user, "incident.change", accessFor(row, user));
    if (row.status === "closed")
      throw new AppError("VALIDATION", "Closed incidents cannot be changed.");

    const data: Prisma.IncidentUncheckedUpdateManyInput = {};
    const events: Parameters<typeof recordEvent>[1][] = [];
    const now = new Date();

    if (input.status !== undefined && input.status !== row.status) {
      assertOk(checkStatusChange(row.status, input.status));
      data.status = input.status;
      events.push({
        incidentId: row.id,
        type: "status_change",
        actorId: user.id,
        payload: { from: row.status, to: input.status },
      });
    } else if (input.status !== undefined && input.severity === undefined) {
      assertOk(checkStatusChange(row.status, input.status)); // surfaces "already <status>"
    }

    if (input.severity !== undefined && input.severity !== row.severity) {
      if (row.status === "resolved")
        throw new AppError("VALIDATION", "Reopen the incident to change severity.");
      data.severity = input.severity;
      data.nextUpdateDueAt = computeNextDue(input.severity, now);
      events.push({
        incidentId: row.id,
        type: "severity_change",
        actorId: user.id,
        payload: { from: row.severity, to: input.severity },
      });
    }

    if (events.length === 0) throw new AppError("VALIDATION", "Nothing to change.");

    await updateWithVersion(tx, row, data, input.version);
    for (const event of events) await recordEvent(tx, event);
  });
  return toDetail(await loadByKey(db, key));
}

export async function resolveIncident(
  user: PublicUser,
  key: string,
  input: ResolveIncidentInput,
): Promise<IncidentDetail> {
  await db.$transaction(async (tx) => {
    const row = await loadByKey(tx, key);
    requireCan(user, "incident.resolve", accessFor(row, user));
    assertOk(checkResolve(row.status, input.summary));

    await updateWithVersion(
      tx,
      row,
      {
        status: "resolved",
        resolvedAt: new Date(),
        resolutionSummary: input.summary,
        nextUpdateDueAt: null,
      },
      input.version,
    );
    await recordEvent(tx, {
      incidentId: row.id,
      type: "resolved",
      actorId: user.id,
      payload: { from: row.status, summary: input.summary },
    });
  });
  return toDetail(await loadByKey(db, key));
}

export async function closeIncident(
  user: PublicUser,
  key: string,
  input: CloseIncidentInput,
): Promise<IncidentDetail> {
  await db.$transaction(async (tx) => {
    const row = await loadByKey(tx, key);
    requireCan(user, "incident.close", accessFor(row, user));
    assertOk(
      checkClose(row.status, {
        hasPostmortem: row.postmortem !== null,
        skipReason: input.skipReason,
      }),
    );

    // No postmortem yet: record the explicit skip reason on a postmortem row.
    if (!row.postmortem) {
      await tx.postmortem.create({ data: { incidentId: row.id, skippedReason: input.skipReason } });
    }
    await updateWithVersion(tx, row, { status: "closed", closedAt: new Date() }, input.version);
    await recordEvent(tx, {
      incidentId: row.id,
      type: "closed",
      actorId: user.id,
      payload: row.postmortem
        ? { postmortem: true }
        : { postmortem: false, skipReason: input.skipReason ?? "" },
    });
  });
  return toDetail(await loadByKey(db, key));
}

export async function reopenIncident(
  user: PublicUser,
  key: string,
  input: ReopenIncidentInput,
): Promise<IncidentDetail> {
  await db.$transaction(async (tx) => {
    const row = await loadByKey(tx, key);
    const check = checkReopen(row.status);
    if (!check.ok) throw new AppError("VALIDATION", check.reason);
    requireCan(user, check.action, accessFor(row, user));

    await updateWithVersion(
      tx,
      row,
      {
        status: REOPEN_STATUS,
        resolvedAt: null,
        closedAt: null,
        nextUpdateDueAt: computeNextDue(row.severity, new Date()),
      },
      input.version,
    );
    await recordEvent(tx, {
      incidentId: row.id,
      type: "reopened",
      actorId: user.id,
      payload: { from: row.status, to: REOPEN_STATUS, reason: input.reason ?? "" },
    });
  });
  return toDetail(await loadByKey(db, key));
}

/** Post a status update: stores it, resets the "next update due" clock and logs a timeline event. */
export async function postUpdate(
  user: PublicUser,
  key: string,
  input: MessageInput,
): Promise<void> {
  await db.$transaction(async (tx) => {
    const row = await loadByKey(tx, key);
    requireCan(user, "timeline.post", accessFor(row, user));
    if (row.status === "closed")
      throw new AppError("VALIDATION", "Closed incidents accept no updates.");

    const now = new Date();
    await tx.statusUpdate.create({
      data: {
        incidentId: row.id,
        authorId: user.id,
        status: row.status,
        message: input.message,
        createdAt: now,
      },
    });
    await tx.incident.update({
      where: { id: row.id },
      data: {
        lastUpdateAt: now,
        nextUpdateDueAt: isActiveStatus(row.status) ? computeNextDue(row.severity, now) : null,
      },
    });
    await recordEvent(tx, {
      incidentId: row.id,
      type: "update",
      actorId: user.id,
      payload: { message: input.message, status: row.status },
    });
  });
}

/** Add a free-form note. Notes do not reset the update clock. */
export async function postNote(user: PublicUser, key: string, input: MessageInput): Promise<void> {
  await db.$transaction(async (tx) => {
    const row = await loadByKey(tx, key);
    requireCan(user, "timeline.post", accessFor(row, user));
    if (row.status === "closed")
      throw new AppError("VALIDATION", "Closed incidents accept no updates.");
    await recordEvent(tx, {
      incidentId: row.id,
      type: "note",
      actorId: user.id,
      payload: { message: input.message },
    });
  });
}
