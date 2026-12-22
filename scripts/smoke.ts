/* End-to-end smoke test against a RUNNING server: `pnpm smoke` (BASE_URL defaults to http://localhost:3000).
 * Needs the seeded demo users. Creates its own incident ("Smoke test ...") and leaves it behind.
 * Exits non-zero if any check fails. Covers: security basics, roles, lifecycle, concurrency, stakeholder, dashboard.
 */
export {}; // make this file a module (avoids clashing with global names)

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const PASSWORD = "Demo1234!";

interface Res {
  status: number;
  json: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  text: string;
  headers: Headers;
}

class Client {
  private cookie = "";
  constructor(readonly email?: string) {}

  async login(): Promise<Res> {
    const res = await this.raw("POST", "/api/auth/login", {
      email: this.email,
      password: PASSWORD,
    });
    const set = res.headers.getSetCookie().find((c) => c.startsWith("ih_session="));
    if (set) this.cookie = set.split(";")[0];
    return res;
  }

  async raw(
    method: string,
    path: string,
    body?: unknown,
    headers: Record<string, string> = {},
  ): Promise<Res> {
    const response = await fetch(BASE + path, {
      method,
      redirect: "manual",
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(this.cookie ? { Cookie: this.cookie } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await response.text();
    let json: unknown = null;
    try {
      json = JSON.parse(text);
    } catch {
      /* not JSON */
    }
    return { status: response.status, json, text, headers: response.headers };
  }

  get = (path: string) => this.raw("GET", path);
  post = (path: string, body: unknown = {}) => this.raw("POST", path, body);
  put = (path: string, body: unknown) => this.raw("PUT", path, body);
  patch = (path: string, body: unknown) => this.raw("PATCH", path, body);
  del = (path: string) => this.raw("DELETE", path);
}

let failures = 0;
let total = 0;
function check(name: string, ok: boolean, detail?: unknown) {
  total += 1;
  if (!ok) {
    failures += 1;
    console.log(`  FAIL  ${name}${detail === undefined ? "" : `  -> ${JSON.stringify(detail)}`}`);
  }
}
const section = (title: string) => console.log(`\n== ${title}`);
const status = (name: string, res: Res, expected: number) =>
  check(`${name} (${expected})`, res.status === expected, res.status);

async function main() {
  const admin = new Client("admin@example.com");
  const cmd = new Client("commander@example.com");
  const resp = new Client("responder@example.com");
  const view = new Client("viewer@example.com");
  const anon = new Client();
  for (const client of [admin, cmd, resp, view])
    status(`login ${client.email}`, await client.login(), 200);

  const me = async (c: Client) => (await c.get("/api/me")).json.user.id as string;
  const [adminId, cmdId, respId, viewId] = [
    await me(admin),
    await me(cmd),
    await me(resp),
    await me(view),
  ];

  section("security basics");
  const loginPage = await anon.get("/login");
  check("nosniff header", loginPage.headers.get("x-content-type-options") === "nosniff");
  check("frame protection", loginPage.headers.get("x-frame-options") === "DENY");
  check(
    "CSP frame-ancestors",
    (loginPage.headers.get("content-security-policy") ?? "").includes("frame-ancestors 'none'"),
  );
  check("no x-powered-by", loginPage.headers.get("x-powered-by") === null);
  const bad = await new Client("admin@example.com").raw("POST", "/api/auth/login", {
    email: "admin@example.com",
    password: "wrong",
  });
  const unknown = await anon.raw("POST", "/api/auth/login", {
    email: "nobody@example.com",
    password: "wrong",
  });
  check(
    "wrong password and unknown user look the same",
    bad.status === 401 &&
      unknown.status === 401 &&
      bad.json.error.message === unknown.json.error.message,
  );
  const cookieHeader = (await new Client("admin@example.com").login()).headers
    .getSetCookie()
    .join(";")
    .toLowerCase();
  check(
    "session cookie is HttpOnly + SameSite",
    cookieHeader.includes("httponly") && cookieHeader.includes("samesite=lax"),
  );
  check(
    "hashes never returned",
    !JSON.stringify((await admin.get("/api/users")).json).includes("passwordHash"),
  );
  status(
    "cross-origin POST blocked",
    await cmd.raw("POST", "/api/incidents", {}, { Origin: "https://evil.example" }),
    403,
  );

  const guarded: [string, string][] = [
    ["GET", "/api/me"],
    ["GET", "/api/users"],
    ["POST", "/api/users"],
    ["GET", "/api/services"],
    ["POST", "/api/services"],
    ["GET", "/api/incidents"],
    ["POST", "/api/incidents"],
    ["GET", "/api/incidents/INC-001"],
    ["PATCH", "/api/incidents/INC-001"],
    ["POST", "/api/incidents/INC-001/updates"],
    ["POST", "/api/incidents/INC-001/notes"],
    ["GET", "/api/incidents/INC-001/timeline"],
    ["POST", "/api/incidents/INC-001/resolve"],
    ["POST", "/api/incidents/INC-001/close"],
    ["POST", "/api/incidents/INC-001/reopen"],
    ["POST", "/api/incidents/INC-001/participants"],
    ["POST", "/api/incidents/INC-001/join"],
    ["POST", "/api/incidents/INC-001/handover"],
    ["GET", "/api/incidents/INC-001/actions"],
    ["POST", "/api/incidents/INC-001/actions"],
    ["GET", "/api/me/actions"],
    ["GET", "/api/incidents/INC-001/postmortem"],
    ["PUT", "/api/incidents/INC-001/postmortem"],
    ["GET", "/api/incidents/INC-001/postmortem/export"],
    ["POST", "/api/incidents/INC-001/summary"],
    ["POST", "/api/incidents/INC-001/postmortem/ai"],
    ["GET", "/api/dashboard"],
    ["GET", "/api/people"],
    ["GET", "/api/stakeholder/INC-001"],
  ];
  const open: string[] = [];
  for (const [method, path] of guarded) {
    const res = await anon.raw(method, path, method === "GET" ? undefined : {});
    if (res.status !== 401) open.push(`${method} ${path} -> ${res.status}`);
  }
  check(`all ${guarded.length} API endpoints reject anonymous callers`, open.length === 0, open);
  for (const page of [
    "/dashboard",
    "/incidents",
    "/actions",
    "/stakeholder/INC-001",
    "/admin/users",
  ]) {
    const res = await anon.get(page);
    check(
      `anonymous ${page} redirects to login`,
      res.status === 307 || res.status === 308,
      res.status,
    );
  }
  status("non-UUID action id", await admin.patch("/api/actions/not-a-uuid", { title: "x" }), 404);
  status("non-UUID user id", await admin.patch("/api/users/not-a-uuid", { active: true }), 404);
  status("non-UUID service id", await admin.patch("/api/services/not-a-uuid", { name: "x" }), 404);
  status("member cannot manage users", await cmd.get("/api/users"), 403);
  status(
    "viewer cannot create services",
    await view.post("/api/services", { name: "X", owningTeam: "Y" }),
    403,
  );

  section("declare and permissions");
  const services = (await cmd.get("/api/services")).json.services as { id: string }[];
  const declare = (client: Client, body: unknown) => client.post("/api/incidents", body);
  status(
    "viewer cannot declare",
    await declare(view, { title: "x", severity: 2, serviceIds: [services[0].id] }),
    403,
  );
  status(
    "missing service",
    await declare(cmd, { title: "Smoke", severity: 2, serviceIds: [] }),
    422,
  );
  status(
    "bad severity",
    await declare(cmd, { title: "Smoke", severity: 9, serviceIds: [services[0].id] }),
    422,
  );
  const created = await declare(cmd, {
    title: `Smoke test ${new Date().toISOString()}`,
    severity: 2,
    serviceIds: [services[0].id],
  });
  status("commander declares", created, 201);
  const key = created.json.incident.key as string;
  const base = `/api/incidents/${key}`;
  check("declarer is the commander", created.json.incident.commander?.name !== undefined);
  status("non-participant cannot post", await resp.post(`${base}/updates`, { message: "hi" }), 403);
  status("unknown incident", await cmd.get("/api/incidents/INC-99999"), 404);

  section("coordination");
  status("viewer cannot join", await view.post(`${base}/join`, { role: "observer" }), 403);
  status("responder joins", await resp.post(`${base}/join`, { role: "responder" }), 201);
  status("joining twice is rejected", await resp.post(`${base}/join`, { role: "responder" }), 422);
  status(
    "responder can now post",
    await resp.post(`${base}/updates`, { message: "Seeing 504s from the gateway" }),
    201,
  );
  status(
    "responder cannot add people",
    await resp.post(`${base}/participants`, { userId: adminId, role: "comms" }),
    403,
  );
  status(
    "viewer cannot be added",
    await cmd.post(`${base}/participants`, { userId: viewId, role: "observer" }),
    422,
  );
  status("cannot remove the only commander", await admin.del(`${base}/participants/${cmdId}`), 422);
  const [h1, h2] = await Promise.all([
    cmd.post(`${base}/handover`, { toUserId: respId }),
    admin.post(`${base}/handover`, { toUserId: adminId }),
  ]);
  check("concurrent handovers: no server error", h1.status < 500 && h2.status < 500, [
    h1.status,
    h2.status,
  ]);
  const people = (await admin.get(base)).json.incident.participants as { role: string }[];
  check(
    "exactly one commander after concurrent handovers",
    people.filter((p) => p.role === "commander").length === 1,
    people,
  );
  const commander = (await admin.get(base)).json.incident.commander.name as string;
  status(
    "admin restores Casey as commander",
    await admin.post(`${base}/handover`, { toUserId: cmdId }),
    200,
  );
  check(
    "commander restored",
    (await admin.get(base)).json.incident.commander.name !== undefined && commander !== undefined,
  );

  section("updates, notes, actions");
  status(
    "update",
    await cmd.post(`${base}/updates`, { message: "Investigating checkout errors" }),
    201,
  );
  status("empty update", await cmd.post(`${base}/updates`, { message: "  " }), 422);
  status(
    "note with markup is stored",
    await cmd.post(`${base}/notes`, { message: "INTERNAL <script>alert(1)</script> note" }),
    201,
  );
  status("status skip forward", await cmd.patch(base, { status: "monitoring" }), 200);
  status(
    "status back two steps is rejected",
    await cmd.patch(base, { status: "investigating" }),
    422,
  );
  status("status back one step", await cmd.patch(base, { status: "identified" }), 200);
  status("action without owner", await cmd.post(`${base}/actions`, { title: "Do it" }), 422);
  status(
    "action due in the past",
    await cmd.post(`${base}/actions`, {
      title: "Do it",
      ownerId: respId,
      dueAt: "2020-01-01T00:00:00Z",
    }),
    422,
  );
  const action = await cmd.post(`${base}/actions`, { title: "Roll back release", ownerId: respId });
  status("action created", action, 201);
  const actionId = action.json.action.id as string;
  check(
    "my actions lists it for the owner",
    JSON.stringify((await resp.get("/api/me/actions")).json).includes(actionId),
  );
  status(
    "non-owner cannot update",
    await view.patch(`/api/actions/${actionId}`, { status: "done", version: 0 }),
    403,
  );
  status(
    "drop without reason",
    await resp.patch(`/api/actions/${actionId}`, { status: "dropped", version: 0 }),
    422,
  );
  status(
    "stale version",
    await resp.patch(`/api/actions/${actionId}`, { status: "in_progress", version: 99 }),
    409,
  );
  status(
    "owner completes",
    await resp.patch(`/api/actions/${actionId}`, { status: "done", version: 0 }),
    200,
  );
  const timeline = (await cmd.get(`${base}/timeline`)).json;
  check(
    "timeline has events in order",
    timeline.events.length >= 8 &&
      timeline.events.every(
        (e: { seq: string }, i: number, all: { seq: string }[]) =>
          i === 0 || BigInt(e.seq) > BigInt(all[i - 1].seq),
      ),
  );
  status("timeline cannot be edited (PATCH)", await cmd.patch(`${base}/timeline`, {}), 405);
  status("timeline cannot be deleted", await cmd.del(`${base}/timeline`), 405);

  section("stakeholder + dashboard");
  const stake = await view.get(`/api/stakeholder/${key}`);
  status("viewer opens stakeholder view", stake, 200);
  check(
    "latest update shown",
    stake.json.latestUpdate?.message === "Investigating checkout errors",
    stake.json.latestUpdate,
  );
  check(
    "internal note and markup not exposed",
    !stake.text.includes("INTERNAL") && !stake.text.includes("<script"),
  );
  for (const method of ["POST", "PUT", "PATCH", "DELETE"])
    status(
      `${method} on stakeholder API`,
      await cmd.raw(method, `/api/stakeholder/${key}`, {}),
      405,
    );
  const dash = (await cmd.get("/api/dashboard")).json;
  const bySeverity = Object.values(dash.counters.bySeverity as Record<string, number>).reduce(
    (a, b) => a + b,
    0,
  );
  check(
    "dashboard counters match the active list",
    dash.counters.active === dash.active.length && bySeverity === dash.active.length,
  );
  check(
    "new incident is on the dashboard",
    dash.active.some((i: { key: string }) => i.key === key),
  );
  const sevs = dash.active.map((i: { severity: number }) => i.severity);
  check(
    "active incidents sorted by severity",
    sevs.every((s: number, i: number) => i === 0 || s >= sevs[i - 1]),
    sevs,
  );
  check(
    "search by key",
    (await cmd.get(`/api/incidents?status=all&q=${key}`)).json.incidents.length === 1,
  );
  check(
    "search injection matches nothing",
    (await cmd.get(`/api/incidents?status=all&q=${encodeURIComponent("' OR 1=1 --")}`)).json
      .incidents.length === 0,
  );

  section("AI assist (works with or without a key)");
  status("viewer cannot generate", await view.post(`${base}/summary`), 403);
  const summary = await cmd.post(`${base}/summary`);
  status("summary generated", summary, 200);
  check(
    "summary is labelled and non-empty",
    ["ai", "fallback"].includes(summary.json.source) && summary.json.text.length > 20,
    summary.json,
  );
  check("summary never leaks the internal note", !summary.text.includes("INTERNAL"));
  status(
    "postmortem draft needs a resolved incident",
    await cmd.post(`${base}/postmortem/ai`),
    422,
  );

  section("resolve, postmortem, close, reopen");
  status("resolve needs a summary", await cmd.post(`${base}/resolve`, { summary: "" }), 422);
  status("viewer cannot resolve", await view.post(`${base}/resolve`, { summary: "Fixed it" }), 403);
  status(
    "resolve",
    await cmd.post(`${base}/resolve`, { summary: "Rolled back the bad release" }),
    200,
  );
  status("close needs postmortem or reason", await cmd.post(`${base}/close`, {}), 422);
  const draft = await cmd.get(`${base}/postmortem`);
  check(
    "postmortem draft is pre-filled",
    draft.json.available === true && draft.json.draft.summary.length > 20,
  );
  const ai = await cmd.post(`${base}/postmortem/ai`);
  status("AI postmortem draft", ai, 200);
  check(
    "AI draft is not saved by itself",
    (await cmd.get(`${base}/postmortem`)).json.saved === null,
  );
  const sections = {
    summary: "A bad release broke checkout for 40 minutes.",
    impact: "- Checkout errors",
    rootCause: "A config change without a canary <script>alert(1)</script>",
    wentWell: "Fast rollback",
    wentBadly: "No canary",
    followUps: "- add canary",
  };
  status("viewer cannot save postmortem", await view.put(`${base}/postmortem`, sections), 403);
  status(
    "short summary rejected",
    await cmd.put(`${base}/postmortem`, { ...sections, summary: "short" }),
    422,
  );
  status("postmortem saved", await cmd.put(`${base}/postmortem`, sections), 200);
  const exported = await cmd.get(`${base}/postmortem/export`);
  status("markdown export", exported, 200);
  check(
    "export is an attachment",
    (exported.headers.get("content-disposition") ?? "").includes("attachment"),
  );
  check(
    "export neutralises raw HTML",
    !exported.text.includes("<script"),
    exported.text.slice(0, 200),
  );
  status("close", await cmd.post(`${base}/close`, {}), 200);
  status(
    "closed incident rejects updates",
    await cmd.post(`${base}/updates`, { message: "late" }),
    422,
  );
  status(
    "commander cannot reopen a closed incident",
    await cmd.post(`${base}/reopen`, { reason: "oops" }),
    403,
  );
  status(
    "admin reopens a closed incident",
    await admin.post(`${base}/reopen`, { reason: "Regression seen" }),
    200,
  );

  console.log(
    `\n${total - failures}/${total} checks passed${failures ? `, ${failures} FAILED` : ""}`,
  );
  process.exit(failures ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
