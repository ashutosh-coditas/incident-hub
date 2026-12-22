import {
  declareIncident,
  declareIncidentSchema,
  listIncidents,
  listIncidentsQuerySchema,
} from "@/modules/incidents";
import { requireUser } from "@/modules/identity";
import { apiRoute, parseJson } from "@/shared/lib/api";

export const GET = apiRoute(async (request) => {
  await requireUser();
  const query = listIncidentsQuerySchema.parse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  return Response.json({ incidents: await listIncidents(query) });
});

export const POST = apiRoute(async (request) => {
  const user = await requireUser();
  const input = await parseJson(request, declareIncidentSchema);
  return Response.json({ incident: await declareIncident(user, input) }, { status: 201 });
});
