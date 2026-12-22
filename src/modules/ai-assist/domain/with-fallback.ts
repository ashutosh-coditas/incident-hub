import type { Generated } from "./types";

export const AI_TIMEOUT_MS = 15_000;

/**
 * Runs the AI call with a timeout. On a missing provider, timeout, error or empty result it returns
 * the deterministic fallback instead, so AI problems never block the user's flow.
 */
export async function withFallback<T>(
  ai: ((signal: AbortSignal) => Promise<T | null>) | null,
  fallback: () => T,
  timeoutMs = AI_TIMEOUT_MS,
): Promise<Generated<T>> {
  if (!ai) {
    return { value: fallback(), source: "fallback", note: "AI is not configured." };
  }

  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error("timeout"));
    }, timeoutMs);
  });

  try {
    const value = await Promise.race([ai(controller.signal), timeout]);
    if (value === null || value === undefined) throw new Error("empty");
    return { value, source: "ai", note: null };
  } catch (error) {
    const timedOut = error instanceof Error && error.message === "timeout";
    return {
      value: fallback(),
      source: "fallback",
      note: timedOut ? "The AI took too long." : "The AI is unavailable right now.",
    };
  } finally {
    clearTimeout(timer);
  }
}
