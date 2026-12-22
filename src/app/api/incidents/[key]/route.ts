import { changeIncident, changeIncidentSchema, getIncident } from "@/modules/incidents";
import { requireUser } from "@/modules/identity";
import { apiRoute, parseJson } from "@/shared/lib/api";

type Context = { params: Promise<{ key: string }> };

export const GET = apiRoute<Context>(async (_request, { params }) => {
  const user = await requireUser();
  const { key } = await params;
  return Response.json(await getIncident(user, key));
});

export const PATCH = apiRoute<Context>(async (request, { params }) => {
  const user = await requireUser();
  const { key } = await params;
  const input = await parseJson(request, changeIncidentSchema);
  return Response.json({ incident: await changeIncident(user, key, input) });
});
