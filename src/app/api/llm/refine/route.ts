import { NextResponse } from "next/server";
import type { ApiSettings, RefineRequestPayload } from "@/lib/types";
import { resolveEffectiveSettings } from "@/lib/llm/server-config";
import { runLlmCompletion } from "@/lib/llm/adapters";
import { parseRefinedCopy } from "@/lib/llm/json-repair";
import {
  buildRefineSystemPrompt,
  buildRefineUserPrompt,
} from "@/lib/prompts/refine-prompt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      settings?: ApiSettings;
      payload?: RefineRequestPayload;
    };

    if (!body.payload) {
      return NextResponse.json(
        { error: "缺少微调参数。" },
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
      systemPrompt: buildRefineSystemPrompt(),
      userPrompt: buildRefineUserPrompt(body.payload),
      expectJson: true,
      isServerProxy: true,
    });

    const variant = parseRefinedCopy(completion.text);
    return NextResponse.json({ variant }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "文案微调失败，请重试。";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
