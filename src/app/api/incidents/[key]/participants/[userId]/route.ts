import { removeParticipant } from "@/modules/coordination";
import { requireUser } from "@/modules/identity";
import { apiRoute, parseUuid } from "@/shared/lib/api";

type Context = { params: Promise<{ key: string; userId: string }> };

export const DELETE = apiRoute<Context>(async (_request, { params }) => {
  const user = await requireUser();
  const { key, userId } = await params;
  await removeParticipant(user, key, parseUuid(userId));
  return Response.json({ ok: true });
});
