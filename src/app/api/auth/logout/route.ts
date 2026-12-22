import { clearSessionCookie } from "@/modules/identity";
import { apiRoute } from "@/shared/lib/api";

export const POST = apiRoute(async () => {
  await clearSessionCookie();
  return Response.json({ ok: true });
});
