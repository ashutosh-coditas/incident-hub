import { describe, expect, it } from "vitest";
import { selectProvider, type ProviderFactory } from "./select-provider";
import type { AiProvider } from "./types";

const make =
  (name: string): ProviderFactory =>
  () =>
    ({
      name,
      summarize: async () => "",
      draftPostmortem: async () => ({}),
    }) as unknown as AiProvider;

const factories = { openai: make("openai"), other: make("other") };

describe("selectProvider", () => {
  it("returns the provider named by config", () => {
    expect(selectProvider({ provider: "openai", apiKey: "k" }, factories)?.name).toBe("openai");
    expect(selectProvider({ provider: " OTHER ", apiKey: "k" }, factories)?.name).toBe("other");
  });

  it("passes the key and options to the factory", () => {
    let seen: unknown;
    selectProvider(
      { provider: "openai", apiKey: " secret ", model: "m", baseUrl: "https://x.test/v1" },
      { openai: (config) => ((seen = config), make("openai")(config)) },
    );
    expect(seen).toMatchObject({ apiKey: "secret", model: "m", baseUrl: "https://x.test/v1" });
  });

  it.each([
    [{}],
    [{ provider: "openai" }],
    [{ apiKey: "k" }],
    [{ provider: "openai", apiKey: "  " }],
    [{ provider: "unknown", apiKey: "k" }],
  ])("returns null (fallback) for %j", (config) => {
    expect(selectProvider(config, factories)).toBeNull();
  });
});
