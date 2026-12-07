import type {
  AnalysisReport,
  AnalyzeRequestPayload,
  ApiSettings,
  CopyVariantEntry,
  RefineRequestPayload,
  VoiceExtractPayload,
} from "@/lib/types";
import {
  inferModelVisionSupport,
  IS_STATIC_EXPORT,
} from "@/lib/llm/presets";
import {
  filterVisionReadyImages,
  runLlmCompletion,
} from "@/lib/llm/adapters";
import {
  normalizeAnalysisReport,
  parseRefinedCopy,
} from "@/lib/llm/json-repair";
import {
  buildAnalyzeSystemPrompt,
  buildAnalyzeUserPrompt,
} from "@/lib/prompts/analyze-prompt";
import {
  buildRefineSystemPrompt,
  buildRefineUserPrompt,
} from "@/lib/prompts/refine-prompt";
import {
  buildVoiceExtractSystemPrompt,
  buildVoiceExtractUserPrompt,
} from "@/lib/prompts/voice-prompt";

async function postProxyJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
  } & T;

  if (!res.ok) {
    throw new Error(data.error || `请求失败（HTTP ${res.status}）`);
  }
  return data;
}

export async function fetchServerStatus(): Promise<{
  serverManaged: boolean;
  providerLabel?: string;
}> {
  if (IS_STATIC_EXPORT) {
    return { serverManaged: false };
  }
  try {
    const res = await fetch("/api/llm/status", { cache: "no-store" });
    if (!res.ok) return { serverManaged: false };
    return (await res.json()) as {
      serverManaged: boolean;
      providerLabel?: string;
    };
  } catch {
    return { serverManaged: false };
  }
}

export async function analyzeDraft(
  settings: ApiSettings,
  payload: AnalyzeRequestPayload
): Promise<{ report: AnalysisReport; modelUsed: string }> {
  const useProxy =
    !IS_STATIC_EXPORT &&
    (settings.connectionMode === "proxy" || !settings.apiKey.trim());

  if (useProxy) {
    const res = await postProxyJson<{
      report: AnalysisReport;
      modelUsed?: string;
    }>("/api/llm/analyze", { settings, payload });
    return {
      report: res.report,
      modelUsed: res.modelUsed || `${settings.provider} · ${settings.model}`,
    };
  }

  const rasterImages = filterVisionReadyImages(payload.images);
  const canSendImages =
    rasterImages.length > 0 &&
    settings.supportsVision &&
    inferModelVisionSupport(
      settings.provider,
      settings.model,
      settings.supportsVision
    );

  const systemPrompt = buildAnalyzeSystemPrompt({
    hasImages: payload.images.length > 0,
    includeImages: canSendImages,
  });
  const userPrompt = buildAnalyzeUserPrompt(payload, {
    includeImages: canSendImages,
  });

  const completion = await runLlmCompletion({
    settings,
    systemPrompt,
    userPrompt,
    images: canSendImages ? rasterImages : [],
    expectJson: true,
    isServerProxy: false,
  });

  return {
    report: normalizeAnalysisReport(completion.text, {
      originalThought: payload.rawText,
      hasImages: payload.images.length > 0,
      visionDegraded:
        (payload.images.length > 0 && !canSendImages) ||
        completion.visionDegraded,
    }),
    modelUsed: `${settings.provider} · ${settings.model}`,
  };
}

export async function refineCopyVariant(
  settings: ApiSettings,
  payload: RefineRequestPayload
): Promise<CopyVariantEntry> {
  const useProxy =
    !IS_STATIC_EXPORT &&
    (settings.connectionMode === "proxy" || !settings.apiKey.trim());

  if (useProxy) {
    const res = await postProxyJson<{ variant: CopyVariantEntry }>(
      "/api/llm/refine",
      { settings, payload }
    );
    return res.variant;
  }

  const completion = await runLlmCompletion({
    settings,
    systemPrompt: buildRefineSystemPrompt(),
    userPrompt: buildRefineUserPrompt(payload),
    expectJson: true,
    isServerProxy: false,
  });

  return parseRefinedCopy(completion.text);
}

export async function extractVoiceFingerprint(
  settings: ApiSettings,
  payload: VoiceExtractPayload
): Promise<string> {
  const useProxy =
    !IS_STATIC_EXPORT &&
    (settings.connectionMode === "proxy" || !settings.apiKey.trim());

  if (useProxy) {
    const res = await postProxyJson<{ fingerprint: string }>("/api/llm/voice", {
      settings,
      payload,
    });
    return res.fingerprint;
  }

  const completion = await runLlmCompletion({
    settings,
    systemPrompt: buildVoiceExtractSystemPrompt(),
    userPrompt: buildVoiceExtractUserPrompt(payload),
    expectJson: false,
    isServerProxy: false,
  });

  return completion.text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

export async function testModelConnection(
  settings: ApiSettings
): Promise<{ ok: boolean; message: string; latencyMs: number }> {
  const startedAt = performance.now();

  if (!IS_STATIC_EXPORT && settings.connectionMode === "proxy") {
    return postProxyJson<{
      ok: boolean;
      message: string;
      latencyMs: number;
    }>("/api/llm/test", { settings });
  }

  await runLlmCompletion({
    settings,
    systemPrompt: "Reply with exactly: OK",
    userPrompt: "ping",
    expectJson: false,
    isServerProxy: false,
  });

  return {
    ok: true,
    message: `直连成功 · ${settings.model}`,
    latencyMs: Math.round(performance.now() - startedAt),
  };
}
