import type { ApiSettings } from "@/lib/types";
import { inferModelVisionSupport } from "@/lib/llm/presets";

export interface LlmImageInput {
  name: string;
  mimeType: string;
  dataUrl: string;
}

export interface LlmCompletionInput {
  settings: ApiSettings;
  systemPrompt: string;
  userPrompt: string;
  images?: LlmImageInput[];
  expectJson?: boolean;
  isServerProxy?: boolean;
}

export interface LlmCompletionResult {
  text: string;
  visionDegraded: boolean;
}

const RASTER_MIMES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export function filterVisionReadyImages(
  images: LlmImageInput[] | undefined
): LlmImageInput[] {
  if (!images || images.length === 0) return [];
  return images.filter((img) => {
    const mime = (img.mimeType || "").toLowerCase();
    return (
      RASTER_MIMES.has(mime) &&
      typeof img.dataUrl === "string" &&
      img.dataUrl.startsWith("data:image/")
    );
  });
}

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } | null {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  return {
    mimeType: match[1],
    base64: match[2],
  };
}

export function buildGeminiEndpoint(baseUrl: string, model: string): string {
  const trimmed = baseUrl.trim().replace(/\/+$/, "");
  const cleanModel = model.trim().replace(/^models\//, "");
  return `${trimmed}/models/${encodeURIComponent(cleanModel)}:generateContent`;
}

export function buildOpenAiEndpoint(baseUrl: string): string {
  const trimmed = baseUrl.trim().replace(/\/+$/, "");
  if (trimmed.endsWith("/chat/completions")) {
    return trimmed;
  }
  return `${trimmed}/chat/completions`;
}

function isReasoningModel(model: string): boolean {
  const lower = model.trim().toLowerCase();
  return (
    lower.includes("deepseek-reasoner") ||
    lower.startsWith("o1") ||
    lower.startsWith("o3") ||
    lower.startsWith("o4")
  );
}

function extractErrorMessage(status: number, bodyText: string): string {
  try {
    const parsed = JSON.parse(bodyText);
    const msg =
      parsed?.error?.message ||
      parsed?.message ||
      (typeof parsed?.error === "string" ? parsed.error : "");
    if (msg) {
      return `上游模型接口返回 ${status}：${msg}`;
    }
  } catch {
    // plain text fallback
  }
  const snippet = bodyText.trim().slice(0, 220);
  return snippet
    ? `上游模型接口返回 ${status}：${snippet}`
    : `上游模型接口请求失败（HTTP ${status}）。`;
}

async function callGemini(params: {
  settings: ApiSettings;
  systemPrompt: string;
  userPrompt: string;
  images: LlmImageInput[];
  expectJson: boolean;
  isServerProxy: boolean;
}): Promise<string> {
  const endpoint = buildGeminiEndpoint(
    params.settings.baseUrl,
    params.settings.model
  );

  const userParts: Array<Record<string, unknown>> = [{ text: params.userPrompt }];
  for (const img of params.images) {
    const parsed = parseDataUrl(img.dataUrl);
    if (parsed) {
      userParts.push({
        inlineData: {
          mimeType: parsed.mimeType,
          data: parsed.base64,
        },
      });
    }
  }

  const execute = async (useJsonMime: boolean) => {
    const generationConfig: Record<string, unknown> = {
      temperature: params.settings.temperature,
    };
    if (useJsonMime) {
      generationConfig.responseMimeType = "application/json";
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": params.settings.apiKey.trim(),
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: params.systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: userParts,
          },
        ],
        generationConfig,
      }),
      redirect: params.isServerProxy ? "error" : "follow",
    });

    const textBody = await res.text();
    return { ok: res.ok, status: res.status, textBody };
  };

  let response = await execute(params.expectJson);
  if (!response.ok && params.expectJson && response.status === 400) {
    response = await execute(false);
  }

  if (!response.ok) {
    throw new Error(extractErrorMessage(response.status, response.textBody));
  }

  const data = JSON.parse(response.textBody) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: string }>;
      };
    }>;
  };

  const text =
    data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim() ?? "";

  if (!text) {
    throw new Error("Gemini 返回了空响应，请检查内容是否触发安全过滤或更换模型重试。");
  }
  return text;
}

export function buildOpenAiPayload(params: {
  model: string;
  systemPrompt: string;
  userPrompt: string;
  images: LlmImageInput[];
  temperature: number;
  useJsonFormat: boolean;
  includeTemperature: boolean;
}): Record<string, unknown> {
  const userContent =
    params.images.length > 0
      ? [
          { type: "text", text: params.userPrompt },
          ...params.images.map((img) => ({
            type: "image_url",
            image_url: {
              url: img.dataUrl,
              detail: "auto",
            },
          })),
        ]
      : params.userPrompt;

  const payload: Record<string, unknown> = {
    model: params.model.trim(),
    messages: [
      { role: "system", content: params.systemPrompt },
      { role: "user", content: userContent },
    ],
  };

  if (params.includeTemperature) {
    payload.temperature = params.temperature;
  }

  if (params.useJsonFormat) {
    payload.response_format = { type: "json_object" };
  }

  return payload;
}

async function callOpenAiCompatible(params: {
  settings: ApiSettings;
  systemPrompt: string;
  userPrompt: string;
  images: LlmImageInput[];
  expectJson: boolean;
  isServerProxy: boolean;
}): Promise<{ text: string; fellBackToTextOnly: boolean }> {
  const endpoint = buildOpenAiEndpoint(params.settings.baseUrl);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${params.settings.apiKey.trim()}`,
  };

  if (endpoint.includes("openrouter.ai")) {
    headers["X-Title"] = "BeforePost";
  }

  const reasoning = isReasoningModel(params.settings.model);

  const execute = async (opts: {
    images: LlmImageInput[];
    useJsonFormat: boolean;
    includeTemperature: boolean;
  }) => {
    const payload = buildOpenAiPayload({
      model: params.settings.model,
      systemPrompt: params.systemPrompt,
      userPrompt: params.userPrompt,
      images: opts.images,
      temperature: params.settings.temperature,
      useJsonFormat: opts.useJsonFormat,
      includeTemperature: opts.includeTemperature,
    });

    const res = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      redirect: params.isServerProxy ? "error" : "follow",
    });

    const textBody = await res.text();
    return { ok: res.ok, status: res.status, textBody };
  };

  let currentImages = params.images;
  let useJsonFormat = params.expectJson && !reasoning;
  let includeTemperature = !reasoning;
  let fellBackToTextOnly = false;

  let response = await execute({
    images: currentImages,
    useJsonFormat,
    includeTemperature,
  });

  // Graceful retry #1: endpoint rejects response_format or temperature
  if (
    !response.ok &&
    response.status === 400 &&
    (useJsonFormat || includeTemperature) &&
    /response_format|json_object|temperature/i.test(response.textBody)
  ) {
    useJsonFormat = false;
    if (/temperature/i.test(response.textBody)) {
      includeTemperature = false;
    }
    response = await execute({
      images: currentImages,
      useJsonFormat,
      includeTemperature,
    });
  }

  // Graceful retry #2: model does not support vision / image_url
  if (
    !response.ok &&
    (response.status === 400 || response.status === 422) &&
    currentImages.length > 0 &&
    /image|vision|multimodal|content.*string|unknown variant/i.test(
      response.textBody
    )
  ) {
    currentImages = [];
    fellBackToTextOnly = true;
    response = await execute({
      images: [],
      useJsonFormat,
      includeTemperature,
    });
  }

  if (!response.ok) {
    throw new Error(extractErrorMessage(response.status, response.textBody));
  }

  const data = JSON.parse(response.textBody) as {
    choices?: Array<{
      message?: {
        content?:
          | string
          | Array<{
              type?: string;
              text?: string;
            }>;
      };
    }>;
  };

  const content = data.choices?.[0]?.message?.content;
  const text =
    typeof content === "string"
      ? content.trim()
      : Array.isArray(content)
      ? content
          .map((part) => part.text ?? "")
          .join("")
          .trim()
      : "";

  if (!text) {
    throw new Error("模型返回了空内容，请检查模型名称或稍后重试。");
  }

  return { text, fellBackToTextOnly };
}

export async function runLlmCompletion(
  input: LlmCompletionInput
): Promise<LlmCompletionResult> {
  const { settings } = input;
  if (!settings.apiKey.trim()) {
    throw new Error("请先在右上角「模型配置」里填写你的 API Key。");
  }
  if (!settings.model.trim()) {
    throw new Error("请先配置有效的模型名称。");
  }

  const hasRawImages = Boolean(input.images && input.images.length > 0);
  const rasterImages = filterVisionReadyImages(input.images);
  const modelAllowsVision =
    settings.supportsVision &&
    inferModelVisionSupport(
      settings.provider,
      settings.model,
      settings.supportsVision
    );

  const imagesToSend = modelAllowsVision ? rasterImages : [];
  const preDegraded = hasRawImages && imagesToSend.length === 0;

  if (settings.provider === "gemini") {
    const text = await callGemini({
      settings,
      systemPrompt: input.systemPrompt,
      userPrompt: input.userPrompt,
      images: imagesToSend,
      expectJson: Boolean(input.expectJson),
      isServerProxy: Boolean(input.isServerProxy),
    });
    return { text, visionDegraded: preDegraded };
  }

  const result = await callOpenAiCompatible({
    settings,
    systemPrompt: input.systemPrompt,
    userPrompt: input.userPrompt,
    images: imagesToSend,
    expectJson: Boolean(input.expectJson),
    isServerProxy: Boolean(input.isServerProxy),
  });

  return {
    text: result.text,
    visionDegraded: preDegraded || result.fellBackToTextOnly,
  };
}
