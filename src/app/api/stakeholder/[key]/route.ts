import { requireUser } from "@/modules/identity";
import { getStakeholderView } from "@/modules/stakeholder";
import { apiRoute } from "@/shared/lib/api";

type Context = { params: Promise<{ key: string }> };

/** Read-only. There is intentionally no POST/PUT/PATCH/DELETE for this resource. */
export const GET = apiRoute<Context>(async (_request, { params }) => {
  const user = await requireUser();
  const { key } = await params;
  return Response.json(await getStakeholderView(user, key), {
    headers: { "Cache-Control": "no-store" },
  });
});
