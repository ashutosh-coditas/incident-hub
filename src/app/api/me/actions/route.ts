import { listMyActions } from "@/modules/actions";
import { requireUser } from "@/modules/identity";
import { apiRoute } from "@/shared/lib/api";

export const GET = apiRoute(async () => {
  const user = await requireUser();
  return Response.json({ actions: await listMyActions(user) });
});
