import { NextResponse } from "next/server";
import type { AnalyzeRequestPayload, ApiSettings } from "@/lib/types";
import { resolveEffectiveSettings } from "@/lib/llm/server-config";
import {
  filterVisionReadyImages,
  runLlmCompletion,
} from "@/lib/llm/adapters";
import { inferModelVisionSupport } from "@/lib/llm/presets";
import { normalizeAnalysisReport } from "@/lib/llm/json-repair";
import {
  buildAnalyzeSystemPrompt,
  buildAnalyzeUserPrompt,
} from "@/lib/prompts/analyze-prompt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      settings?: ApiSettings;
      payload?: AnalyzeRequestPayload;
    };

    const payload = body.payload;
    if (!payload) {
      return NextResponse.json(
        { error: "缺少必要的请求参数。" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (
      !payload.rawText.trim() &&
      (!payload.images || payload.images.length === 0)
    ) {
      return NextResponse.json(
        { error: "先写两句话，或丢一张照片进来。" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (payload.images && payload.images.length > 6) {
      return NextResponse.json(
        { error: "单次最多支持分析 6 张图片。" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const resolved = resolveEffectiveSettings(body.settings);
    if (!resolved.ok) {
      return NextResponse.json(
        { error: resolved.error },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const safeSettings = resolved.settings;
    const rasterImages = filterVisionReadyImages(payload.images);
    const canSendImages =
      rasterImages.length > 0 &&
      safeSettings.supportsVision &&
      inferModelVisionSupport(
        safeSettings.provider,
        safeSettings.model,
        safeSettings.supportsVision
      );

    const systemPrompt = buildAnalyzeSystemPrompt({
      hasImages: payload.images.length > 0,
      includeImages: canSendImages,
    });
    const userPrompt = buildAnalyzeUserPrompt(payload, {
      includeImages: canSendImages,
    });

    const completion = await runLlmCompletion({
      settings: safeSettings,
      systemPrompt,
      userPrompt,
      images: canSendImages ? rasterImages : [],
      expectJson: true,
      isServerProxy: true,
    });

    const report = normalizeAnalysisReport(completion.text, {
      originalThought: payload.rawText,
      hasImages: payload.images.length > 0,
      visionDegraded:
        (payload.images.length > 0 && !canSendImages) ||
        completion.visionDegraded,
    });

    return NextResponse.json(
      {
        report,
        modelUsed: resolved.usedServerDefault
          ? `默认模型 · ${safeSettings.model}`
          : `${safeSettings.provider} · ${safeSettings.model}`,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "评估失败，请检查模型配置。";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
