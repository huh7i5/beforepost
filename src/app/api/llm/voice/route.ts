import { NextResponse } from "next/server";
import type { ApiSettings, VoiceExtractPayload } from "@/lib/types";
import { resolveEffectiveSettings } from "@/lib/llm/server-config";
import { runLlmCompletion } from "@/lib/llm/adapters";
import {
  buildVoiceExtractSystemPrompt,
  buildVoiceExtractUserPrompt,
} from "@/lib/prompts/voice-prompt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      settings?: ApiSettings;
      payload?: VoiceExtractPayload;
    };

    if (!body.payload) {
      return NextResponse.json(
        { error: "缺少语风提炼参数。" },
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

    const completion = await runLlmCompletion({
      settings: resolved.settings,
      systemPrompt: buildVoiceExtractSystemPrompt(),
      userPrompt: buildVoiceExtractUserPrompt(body.payload),
      expectJson: false,
      isServerProxy: true,
    });

    const fingerprint = completion.text
      .replace(/<think>[\s\S]*?<\/think>/gi, "")
      .trim();

    return NextResponse.json({ fingerprint }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "语风指纹提炼失败，请稍后重试。";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
