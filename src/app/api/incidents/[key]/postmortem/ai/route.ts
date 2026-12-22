import { generatePostmortemDraft } from "@/modules/ai-assist";
import { requireUser } from "@/modules/identity";
import { apiRoute } from "@/shared/lib/api";

type Context = { params: Promise<{ key: string }> };

/** Generates (does not save) postmortem sections. The editor shows them for review. */
export const POST = apiRoute<Context>(async (_request, { params }) => {
  const user = await requireUser();
  const { key } = await params;
  return Response.json(await generatePostmortemDraft(user, key), {
    headers: { "Cache-Control": "no-store" },
  });
});
