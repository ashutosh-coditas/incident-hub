import { createAction, createActionSchema, listIncidentActions } from "@/modules/actions";
import { requireUser } from "@/modules/identity";
import { apiRoute, parseJson } from "@/shared/lib/api";

type Context = { params: Promise<{ key: string }> };

export const GET = apiRoute<Context>(async (_request, { params }) => {
  const user = await requireUser();
  const { key } = await params;
  return Response.json({ actions: await listIncidentActions(key, user) });
});

export const POST = apiRoute<Context>(async (request, { params }) => {
  const user = await requireUser();
  const { key } = await params;
  const input = await parseJson(request, createActionSchema);
  return Response.json({ action: await createAction(user, key, input) }, { status: 201 });
});
