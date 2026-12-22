import { requireUser } from "@/modules/identity";
import { exportPostmortemMarkdown } from "@/modules/postmortem";
import { apiRoute } from "@/shared/lib/api";

type Context = { params: Promise<{ key: string }> };

/** Markdown download of the saved postmortem plus the incident timeline. */
export const GET = apiRoute<Context>(async (_request, { params }) => {
  const user = await requireUser();
  const { key } = await params;
  const { filename, markdown } = await exportPostmortemMarkdown(user, key);
  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
});
