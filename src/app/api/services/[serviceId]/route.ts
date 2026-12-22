import { requireCan, requireUser } from "@/modules/identity";
import { updateService, updateServiceSchema } from "@/modules/services";
import { apiRoute, parseJson, parseUuid } from "@/shared/lib/api";

type Context = { params: Promise<{ serviceId: string }> };

export const PATCH = apiRoute<Context>(async (request, { params }) => {
  const user = await requireUser();
  requireCan(user, "admin.manage");
  const id = parseUuid((await params).serviceId);
  const input = await parseJson(request, updateServiceSchema);
  return Response.json({ service: await updateService(id, input) });
});
