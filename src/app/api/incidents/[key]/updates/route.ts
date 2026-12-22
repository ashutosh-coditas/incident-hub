import { postUpdate } from "@/modules/incidents";
import { requireUser } from "@/modules/identity";
import { messageSchema } from "@/modules/timeline";
import { apiRoute, parseJson } from "@/shared/lib/api";

type Context = { params: Promise<{ key: string }> };

export const POST = apiRoute<Context>(async (request, { params }) => {
  const user = await requireUser();
  const { key } = await params;
  const input = await parseJson(request, messageSchema);
  await postUpdate(user, key, input);
  return Response.json({ ok: true }, { status: 201 });
});
