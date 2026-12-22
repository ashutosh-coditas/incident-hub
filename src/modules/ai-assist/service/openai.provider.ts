import { detectSecrets } from "@/modules/timeline";
import { parseSections, cleanText } from "../domain/parse-output";
import { buildPostmortemPrompt, buildSummaryPrompt, type Prompt } from "../domain/prompt";
import type { ProviderFactory } from "../domain/select-provider";
import type { AiProvider } from "../domain/types";

const DEFAULT_BASE_URL = "https://api.openai.com/v1";
const DEFAULT_MODEL = "gpt-4o-mini";

/** Works with OpenAI and any OpenAI-compatible endpoint (set AI_BASE_URL). The key never leaves the server. */
export const createOpenAiProvider: ProviderFactory = (config): AiProvider => {
  const base = (config.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, "");
  const model = config.model || DEFAULT_MODEL;

  async function complete(prompt: Prompt, signal: AbortSignal, json: boolean): Promise<string> {
    const response = await fetch(`${base}/chat/completions`, {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        ...(json ? { response_format: { type: "json_object" } } : {}),
        messages: [
          { role: "system", content: prompt.system },
          { role: "user", content: prompt.user },
        ],
      }),
    });
    // Do not include the response body or headers in errors: they can echo request details.
    if (!response.ok) throw new Error(`AI request failed with status ${response.status}`);
    const body = (await response.json()) as { choices?: { message?: { content?: string } }[] };
    return body.choices?.[0]?.message?.content ?? "";
  }

  return {
    name: "openai",
    async summarize(facts, signal) {
      const text = cleanText(
        await complete(buildSummaryPrompt(facts, detectSecrets), signal, false),
      );
      if (!text) throw new Error("empty summary");
      return text;
    },
    async draftPostmortem(facts, signal) {
      const sections = parseSections(
        await complete(buildPostmortemPrompt(facts, detectSecrets), signal, true),
      );
      if (!sections) throw new Error("unusable postmortem draft");
      return sections;
    },
  };
};
