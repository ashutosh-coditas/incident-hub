import { requireCan, requireUser, updateUser, updateUserSchema } from "@/modules/identity";
import { apiRoute, parseJson } from "@/shared/lib/api";

type Context = { params: Promise<{ userId: string }> };

export const PATCH = apiRoute<Context>(async (request, { params }) => {
  const actor = await requireUser();
  requireCan(actor, "admin.manage");
  const { userId } = await params;
  const input = await parseJson(request, updateUserSchema);
  return Response.json({ user: await updateUser(actor, userId, input) });
});
