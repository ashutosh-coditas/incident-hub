import { getIncidentId } from "@/modules/incidents";
import { requireUser } from "@/modules/identity";
import { listEvents } from "@/modules/timeline";
import { apiRoute } from "@/shared/lib/api";

type Context = { params: Promise<{ key: string }> };

/** Polling endpoint: GET /api/incidents/INC-001/timeline?after=<cursor> */
export const GET = apiRoute<Context>(async (request, { params }) => {
  await requireUser();
  const { key } = await params;
  const incidentId = await getIncidentId(key);
  const after = new URL(request.url).searchParams.get("after") ?? "0";
  return Response.json(await listEvents(incidentId, after), {
    headers: { "Cache-Control": "no-store" },
  });
});
