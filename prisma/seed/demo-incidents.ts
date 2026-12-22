/* Demo incidents for the 5-minute demo (see docs/demo-script.md).
 * Only inserted into an EMPTY incidents table, so re-running the seed never duplicates or overwrites work.
 * Times are relative to "now" so the active incident is always overdue for its update.
 */
import type { Prisma, PrismaClient, TimelineEventType } from "../../src/generated/prisma/client";

const MIN = 60_000;

type Db = PrismaClient;
type Person = { id: string; name: string };

export async function seedDemoIncidents(db: Db): Promise<number> {
  if ((await db.incident.count()) > 0) return 0;

  const people = await db.user.findMany({
    where: {
      email: { in: ["admin@example.com", "commander@example.com", "responder@example.com"] },
    },
  });
  const by = (email: string): Person => {
    const user = people.find((p) => p.email === email);
    if (!user) throw new Error(`Demo user ${email} is missing`);
    return { id: user.id, name: user.name };
  };
  const alex = by("admin@example.com");
  const casey = by("commander@example.com");
  const riley = by("responder@example.com");

  const services = await db.service.findMany();
  const svc = (name: string) => {
    const found = services.find((s) => s.name === name);
    if (!found) throw new Error(`Demo service ${name} is missing`);
    return found.id;
  };

  const now = Date.now();
  const ago = (minutes: number) => new Date(now - minutes * MIN);

  const event = (
    incidentId: string,
    type: TimelineEventType,
    actor: Person | null,
    at: Date,
    payload: Prisma.InputJsonObject,
  ) =>
    db.timelineEvent.create({
      data: { incidentId, type, actorId: actor?.id ?? null, payload, createdAt: at },
    });

  const people3 = async (
    incidentId: string,
    joinedAt: Date,
    roles: [Person, "commander" | "comms" | "responder" | "observer"][],
  ) => {
    for (const [person, role] of roles) {
      await db.participant.create({ data: { incidentId, userId: person.id, role, joinedAt } });
    }
  };

  // 1. Active SEV2, identified, update overdue (SEV2 cadence is 30 min, last update 45 min ago).
  const active = await db.incident.create({
    data: {
      title: "Checkout payments failing for some customers",
      description: "Roughly one in five card payments returns an error at the final step.",
      severity: 2,
      status: "identified",
      declaredById: casey.id,
      declaredAt: ago(75),
      lastUpdateAt: ago(45),
      nextUpdateDueAt: ago(15),
      services: { create: [{ serviceId: svc("Payments") }, { serviceId: svc("API Gateway") }] },
    },
  });
  await people3(active.id, ago(75), [
    [casey, "commander"],
    [riley, "responder"],
    [alex, "comms"],
  ]);
  await event(active.id, "incident_declared", casey, ago(75), {
    title: active.title,
    severity: 2,
    serviceIds: [svc("Payments"), svc("API Gateway")],
  });
  await event(active.id, "role_change", casey, ago(74), {
    action: "added",
    userId: riley.id,
    name: riley.name,
    role: "responder",
  });
  await event(active.id, "role_change", casey, ago(74), {
    action: "added",
    userId: alex.id,
    name: alex.name,
    role: "comms",
  });
  await db.statusUpdate.create({
    data: {
      incidentId: active.id,
      authorId: casey.id,
      status: "investigating",
      message: "We are seeing failed card payments at checkout and are investigating.",
      createdAt: ago(70),
    },
  });
  await event(active.id, "update", casey, ago(70), {
    message: "We are seeing failed card payments at checkout and are investigating.",
    status: "investigating",
  });
  await event(active.id, "note", riley, ago(62), {
    message: "Errors started right after the 14:05 release of the payments service.",
  });
  await event(active.id, "status_change", casey, ago(50), {
    from: "investigating",
    to: "identified",
  });
  await db.statusUpdate.create({
    data: {
      incidentId: active.id,
      authorId: casey.id,
      status: "identified",
      message:
        "The cause is a bad configuration in the latest payments release. We are rolling it back.",
      createdAt: ago(45),
    },
  });
  await event(active.id, "update", casey, ago(45), {
    message:
      "The cause is a bad configuration in the latest payments release. We are rolling it back.",
    status: "identified",
  });

  const rollback = await db.actionItem.create({
    data: {
      incidentId: active.id,
      title: "Roll back payments release 2026.12.22",
      ownerId: riley.id,
      createdById: casey.id,
      kind: "mitigation",
      status: "in_progress",
      dueAt: new Date(now + 30 * MIN),
      createdAt: ago(48),
    },
  });
  const timeout = await db.actionItem.create({
    data: {
      incidentId: active.id,
      title: "Raise gateway retry limit for payment calls",
      ownerId: riley.id,
      createdById: casey.id,
      kind: "mitigation",
      status: "open",
      dueAt: ago(20),
      createdAt: ago(47),
    },
  });
  const alerting = await db.actionItem.create({
    data: {
      incidentId: active.id,
      title: "Add error-rate alert for checkout",
      ownerId: casey.id,
      createdById: casey.id,
      kind: "follow_up",
      status: "open",
      dueAt: new Date(now + 3 * 24 * 60 * MIN),
      createdAt: ago(40),
    },
  });
  for (const [action, owner, at] of [
    [rollback, riley, 48],
    [timeout, riley, 47],
    [alerting, casey, 40],
  ] as const) {
    await event(active.id, "action_created", casey, ago(at), {
      actionId: action.id,
      title: action.title,
      owner: owner.name,
      kind: action.kind,
      message: `${action.title} (owner: ${owner.name})`,
    });
  }
  await db.incident.update({ where: { id: active.id }, data: { version: 3 } });

  // 2. Resolved SEV3 without a postmortem yet: good for "generate draft, export, close".
  const resolved = await db.incident.create({
    data: {
      title: "Search results loading slowly",
      severity: 3,
      status: "resolved",
      declaredById: casey.id,
      declaredAt: ago(300),
      resolvedAt: ago(180),
      lastUpdateAt: ago(190),
      resolutionSummary:
        "A stuck indexing job was starving the search cluster. Restarted the job and added a cap on its memory.",
      services: { create: [{ serviceId: svc("Search") }] },
    },
  });
  await people3(resolved.id, ago(300), [
    [casey, "commander"],
    [riley, "responder"],
  ]);
  await event(resolved.id, "incident_declared", casey, ago(300), {
    title: resolved.title,
    severity: 3,
    serviceIds: [svc("Search")],
  });
  await db.statusUpdate.create({
    data: {
      incidentId: resolved.id,
      authorId: casey.id,
      status: "investigating",
      message: "Search is slower than usual. We are looking into it.",
      createdAt: ago(290),
    },
  });
  await event(resolved.id, "update", casey, ago(290), {
    message: "Search is slower than usual. We are looking into it.",
    status: "investigating",
  });
  await event(resolved.id, "status_change", casey, ago(240), {
    from: "investigating",
    to: "identified",
  });
  await event(resolved.id, "note", riley, ago(235), {
    message: "An indexing job has been running for 9 hours and is using most of the memory.",
  });
  const searchFix = await db.actionItem.create({
    data: {
      incidentId: resolved.id,
      title: "Restart the indexing job",
      ownerId: riley.id,
      createdById: casey.id,
      kind: "mitigation",
      status: "done",
      completedAt: ago(185),
      createdAt: ago(238),
    },
  });
  await event(resolved.id, "action_created", casey, ago(238), {
    actionId: searchFix.id,
    title: searchFix.title,
    owner: riley.name,
    kind: "mitigation",
    message: `${searchFix.title} (owner: ${riley.name})`,
  });
  await event(resolved.id, "action_completed", riley, ago(185), {
    actionId: searchFix.id,
    title: searchFix.title,
    message: `${searchFix.title} completed`,
  });
  await event(resolved.id, "resolved", casey, ago(180), { summary: resolved.resolutionSummary });

  // 3. Closed SEV1 with a finished postmortem.
  const closed = await db.incident.create({
    data: {
      title: "Login outage after auth deploy",
      severity: 1,
      status: "closed",
      declaredById: alex.id,
      declaredAt: ago(2 * 24 * 60),
      resolvedAt: ago(2 * 24 * 60 - 50),
      closedAt: ago(24 * 60),
      resolutionSummary: "Rolled back the auth deploy; sessions recovered within minutes.",
      services: { create: [{ serviceId: svc("Auth Service") }, { serviceId: svc("API Gateway") }] },
    },
  });
  await people3(closed.id, ago(2 * 24 * 60), [
    [alex, "commander"],
    [casey, "responder"],
  ]);
  await event(closed.id, "incident_declared", alex, ago(2 * 24 * 60), {
    title: closed.title,
    severity: 1,
    serviceIds: [svc("Auth Service"), svc("API Gateway")],
  });
  await event(closed.id, "update", alex, ago(2 * 24 * 60 - 5), {
    message: "Users cannot log in. We are investigating.",
    status: "investigating",
  });
  await event(closed.id, "resolved", alex, ago(2 * 24 * 60 - 50), {
    summary: closed.resolutionSummary,
  });
  await db.postmortem.create({
    data: {
      incidentId: closed.id,
      summary:
        "A deploy of the auth service shipped a session-signing change that invalidated every active session. Login was unavailable for 50 minutes.",
      impact:
        "- Services affected: Auth Service, API Gateway\n- Severity: SEV1\n- Time to resolve: 50m",
      rootCause:
        "The change was not backwards compatible with existing session tokens, and the release process had no compatibility check or canary.",
      wentWell: "Detection was fast (alerts fired within 2 minutes) and the rollback was clean.",
      wentBadly:
        "There was no canary stage for the auth service, so the problem reached everyone at once.",
      followUps:
        "- [x] Add a token compatibility test to the auth pipeline\n- [ ] Introduce canary deploys for the auth service",
    },
  });
  await event(closed.id, "postmortem_event", alex, ago(30 * 60), {
    action: "created",
    message: "Postmortem created",
  });
  await event(closed.id, "closed", alex, ago(24 * 60), { postmortem: true });

  return 3;
}
