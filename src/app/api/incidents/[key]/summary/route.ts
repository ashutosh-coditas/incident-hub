import { generateSummary } from "@/modules/ai-assist";
import { requireUser } from "@/modules/identity";
import { apiRoute } from "@/shared/lib/api";

type Context = { params: Promise<{ key: string }> };

/** Generates (does not save) a stakeholder summary. Uses the AI when configured, else a template. */
export const POST = apiRoute<Context>(async (_request, { params }) => {
  const user = await requireUser();
  const { key } = await params;
  return Response.json(await generateSummary(user, key), {
    headers: { "Cache-Control": "no-store" },
  });
});
