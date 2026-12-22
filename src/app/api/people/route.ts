import { listDirectory, requireUser } from "@/modules/identity";
import { apiRoute } from "@/shared/lib/api";

/** Active people (id, name, account role) for pickers. Any signed-in user. */
export const GET = apiRoute(async () => {
  await requireUser();
  return Response.json({ people: await listDirectory() });
});
