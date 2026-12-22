import { requireUser } from "@/modules/identity";
import { getPostmortem, savePostmortem, savePostmortemSchema } from "@/modules/postmortem";
import { apiRoute, parseJson } from "@/shared/lib/api";

type Context = { params: Promise<{ key: string }> };

export const GET = apiRoute<Context>(async (_request, { params }) => {
  const user = await requireUser();
  const { key } = await params;
  return Response.json(await getPostmortem(user, key));
});

export const PUT = apiRoute<Context>(async (request, { params }) => {
  const user = await requireUser();
  const { key } = await params;
  const input = await parseJson(request, savePostmortemSchema);
  await savePostmortem(user, key, input);
  return Response.json({ ok: true });
});
