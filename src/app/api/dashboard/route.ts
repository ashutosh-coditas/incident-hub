import { getDashboard } from "@/modules/dashboard";
import { requireUser } from "@/modules/identity";
import { apiRoute } from "@/shared/lib/api";

export const GET = apiRoute(async () => {
  const user = await requireUser();
  return Response.json(await getDashboard(user));
});
