import { reopenIncident, reopenIncidentSchema } from "@/modules/incidents";
import { requireUser } from "@/modules/identity";
import { apiRoute, parseJson } from "@/shared/lib/api";

type Context = { params: Promise<{ key: string }> };

export const POST = apiRoute<Context>(async (request, { params }) => {
  const user = await requireUser();
  const { key } = await params;
  const input = await parseJson(request, reopenIncidentSchema);
  return Response.json({ incident: await reopenIncident(user, key, input) });
});
