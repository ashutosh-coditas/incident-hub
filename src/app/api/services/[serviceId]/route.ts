import { requireCan, requireUser } from "@/modules/identity";
import { updateService, updateServiceSchema } from "@/modules/services";
import { apiRoute, parseJson } from "@/shared/lib/api";

type Context = { params: Promise<{ serviceId: string }> };

export const PATCH = apiRoute<Context>(async (request, { params }) => {
  const user = await requireUser();
  requireCan(user, "admin.manage");
  const { serviceId } = await params;
  const input = await parseJson(request, updateServiceSchema);
  return Response.json({ service: await updateService(serviceId, input) });
});
