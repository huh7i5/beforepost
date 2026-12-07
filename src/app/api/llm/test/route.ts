import { NextResponse } from "next/server";
import type { ApiSettings } from "@/lib/types";
import { validateOutboundBaseUrl } from "@/lib/security/url-guard";
import { runLlmCompletion } from "@/lib/llm/adapters";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

export async function POST(request: Request) {
  const startedAt = Date.now();
  try {
    const body = (await request.json()) as { settings?: ApiSettings };
    if (!body.settings) {
      return NextResponse.json(
        { error: "缺少模型配置。" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const urlCheck = validateOutboundBaseUrl(body.settings.baseUrl, {
      allowLocalDev: process.env.NODE_ENV === "development",
    });
    if (!urlCheck.ok || !urlCheck.normalizedUrl) {
      return NextResponse.json(
        { error: urlCheck.error || "非法的 API Base URL。" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await runLlmCompletion({
      settings: { ...body.settings, baseUrl: urlCheck.normalizedUrl },
      systemPrompt: "Reply with exactly: OK",
      userPrompt: "ping",
      expectJson: false,
      isServerProxy: true,
    });

    return NextResponse.json(
      {
        ok: true,
        message: `代理连通成功 · 当前模型 ${body.settings.model}`,
        latencyMs: Date.now() - startedAt,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "连通测试失败，请检查 Key 与接口地址。";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
