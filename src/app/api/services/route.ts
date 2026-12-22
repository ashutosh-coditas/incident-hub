import { requireCan, requireUser } from "@/modules/identity";
import { createService, createServiceSchema, listServices } from "@/modules/services";
import { apiRoute, parseJson } from "@/shared/lib/api";

export const GET = apiRoute(async (request) => {
  const user = await requireUser();
  const wantsAll = new URL(request.url).searchParams.get("includeArchived") === "true";
  const includeArchived = wantsAll && user.role === "admin";
  return Response.json({ services: await listServices({ includeArchived }) });
});

export const POST = apiRoute(async (request) => {
  const user = await requireUser();
  requireCan(user, "admin.manage");
  const input = await parseJson(request, createServiceSchema);
  return Response.json({ service: await createService(input) }, { status: 201 });
});
