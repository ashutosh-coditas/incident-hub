import type { AiProvider } from "./types";

export interface AiConfig {
  provider?: string;
  apiKey?: string;
  model?: string;
  baseUrl?: string;
}

export type ProviderFactory = (config: Required<Pick<AiConfig, "apiKey">> & AiConfig) => AiProvider;

/**
 * Picks the provider named by AI_PROVIDER. Returns null (use the fallback) when nothing is configured,
 * the key is missing, or the name is unknown.
 */
export function selectProvider(
  config: AiConfig,
  factories: Record<string, ProviderFactory>,
): AiProvider | null {
  const name = config.provider?.trim().toLowerCase();
  const apiKey = config.apiKey?.trim();
  if (!name || !apiKey) return null;
  const factory = factories[name];
  return factory ? factory({ ...config, apiKey }) : null;
}
