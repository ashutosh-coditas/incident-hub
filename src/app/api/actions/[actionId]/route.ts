import { updateAction, updateActionSchema } from "@/modules/actions";
import { requireUser } from "@/modules/identity";
import { apiRoute, parseJson, parseUuid } from "@/shared/lib/api";

type Context = { params: Promise<{ actionId: string }> };

export const PATCH = apiRoute<Context>(async (request, { params }) => {
  const user = await requireUser();
  const id = parseUuid((await params).actionId);
  const input = await parseJson(request, updateActionSchema);
  return Response.json({ action: await updateAction(user, id, input) });
});
