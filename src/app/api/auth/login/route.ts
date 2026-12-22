import { login, loginSchema, setSessionCookie } from "@/modules/identity";
import { apiRoute, parseJson } from "@/shared/lib/api";

export const POST = apiRoute(async (request) => {
  const input = await parseJson(request, loginSchema);
  const clientKey = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const user = await login(input, clientKey);
  await setSessionCookie(user.id);
  return Response.json({ user });
});
