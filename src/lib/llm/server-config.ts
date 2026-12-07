import type { ApiSettings, ProviderId } from "@/lib/types";
import {
  inferModelVisionSupport,
  PROVIDER_PRESETS,
} from "@/lib/llm/presets";
import { validateOutboundBaseUrl } from "@/lib/security/url-guard";

const VALID_PROVIDERS = new Set<ProviderId>([
  "gemini",
  "openai",
  "deepseek",
  "openrouter",
  "custom",
]);

export function hasServerDefaultKey(): boolean {
  return Boolean(process.env.BEFOREPOST_API_KEY?.trim());
}

export function getServerDefaultStatus(): {
  serverManaged: boolean;
  providerLabel?: string;
} {
  if (!hasServerDefaultKey()) {
    return { serverManaged: false };
  }
  const rawProvider = (
    process.env.BEFOREPOST_PROVIDER?.trim().toLowerCase() || "gemini"
  ) as ProviderId;
  const provider: ProviderId = VALID_PROVIDERS.has(rawProvider)
    ? rawProvider
    : "gemini";
  const preset = PROVIDER_PRESETS[provider];
  const model = process.env.BEFOREPOST_MODEL?.trim() || preset.defaultModel;
  return {
    serverManaged: true,
    providerLabel: `${preset.name} · ${model}`,
  };
}

export function resolveEffectiveSettings(
  clientSettings?: ApiSettings
): { ok: true; settings: ApiSettings; usedServerDefault: boolean } | { ok: false; error: string } {
  const clientHasKey = Boolean(clientSettings?.apiKey?.trim());

  if (clientHasKey && clientSettings) {
    const urlCheck = validateOutboundBaseUrl(clientSettings.baseUrl, {
      allowLocalDev: process.env.NODE_ENV === "development",
    });
    if (!urlCheck.ok || !urlCheck.normalizedUrl) {
      return {
        ok: false,
        error: urlCheck.error || "API Base URL 无效。",
      };
    }
    return {
      ok: true,
      usedServerDefault: false,
      settings: {
        ...clientSettings,
        baseUrl: urlCheck.normalizedUrl,
      },
    };
  }

  const serverKey = process.env.BEFOREPOST_API_KEY?.trim();
  if (serverKey) {
    const rawProvider = (
      process.env.BEFOREPOST_PROVIDER?.trim().toLowerCase() || "gemini"
    ) as ProviderId;
    const provider: ProviderId = VALID_PROVIDERS.has(rawProvider)
      ? rawProvider
      : "gemini";
    const preset = PROVIDER_PRESETS[provider];
    const baseUrl =
      process.env.BEFOREPOST_BASE_URL?.trim() || preset.defaultBaseUrl;
    const model = process.env.BEFOREPOST_MODEL?.trim() || preset.defaultModel;
    const envVision = process.env.BEFOREPOST_SUPPORTS_VISION?.trim();
    const supportsVision =
      envVision === "true"
        ? true
        : envVision === "false"
        ? false
        : inferModelVisionSupport(provider, model, preset.defaultSupportsVision);

    return {
      ok: true,
      usedServerDefault: true,
      settings: {
        provider,
        apiKey: serverKey,
        baseUrl: baseUrl.replace(/\/+$/, ""),
        model,
        supportsVision,
        connectionMode: "proxy",
        temperature: 0.7,
      },
    };
  }

  return {
    ok: false,
    error: "请先点右上角填写一个 API Key，或点击下方示例直接体验。",
  };
}
