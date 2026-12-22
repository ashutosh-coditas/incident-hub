import {
  createUser,
  createUserSchema,
  listUsers,
  requireCan,
  requireUser,
} from "@/modules/identity";
import { apiRoute, parseJson } from "@/shared/lib/api";

export const GET = apiRoute(async () => {
  const user = await requireUser();
  requireCan(user, "admin.manage");
  return Response.json({ users: await listUsers() });
});

export const POST = apiRoute(async (request) => {
  const user = await requireUser();
  requireCan(user, "admin.manage");
  const input = await parseJson(request, createUserSchema);
  return Response.json({ user: await createUser(input) }, { status: 201 });
});
