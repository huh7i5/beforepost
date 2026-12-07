import { afterEach, describe, expect, it } from "vitest";
import { resolveEffectiveSettings } from "@/lib/llm/server-config";
import { DEFAULT_API_SETTINGS } from "@/lib/llm/presets";

describe("resolveEffectiveSettings (BYOK + server zero-config)", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("prefers client-supplied API key when present", () => {
    process.env.BEFOREPOST_API_KEY = "server-key";
    const res = resolveEffectiveSettings({
      ...DEFAULT_API_SETTINGS,
      apiKey: "client-key",
    });

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.usedServerDefault).toBe(false);
      expect(res.settings.apiKey).toBe("client-key");
    }
  });

  it("falls back to BEFOREPOST_API_KEY env when client key is empty", () => {
    process.env.BEFOREPOST_API_KEY = "server-default-key";
    process.env.BEFOREPOST_PROVIDER = "openai";
    process.env.BEFOREPOST_MODEL = "gpt-4.1-mini";

    const res = resolveEffectiveSettings({
      ...DEFAULT_API_SETTINGS,
      apiKey: "",
    });

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.usedServerDefault).toBe(true);
      expect(res.settings.provider).toBe("openai");
      expect(res.settings.model).toBe("gpt-4.1-mini");
      expect(res.settings.apiKey).toBe("server-default-key");
    }
  });

  it("returns friendly error when neither client nor server key exists", () => {
    delete process.env.BEFOREPOST_API_KEY;
    const res = resolveEffectiveSettings({
      ...DEFAULT_API_SETTINGS,
      apiKey: "",
    });

    expect(res.ok).toBe(false);
  });
});
