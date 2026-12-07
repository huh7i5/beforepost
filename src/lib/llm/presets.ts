import type { ApiSettings, ProviderId } from "@/lib/types";

export interface ProviderPreset {
  id: ProviderId;
  name: string;
  tagline: string;
  protocol: "gemini" | "openai-compatible";
  defaultBaseUrl: string;
  defaultModel: string;
  defaultSupportsVision: boolean;
  suggestedModels: Array<{
    id: string;
    label: string;
    supportsVision: boolean;
  }>;
  keyPlaceholder: string;
  corsFriendly: boolean;
  helperNote: string;
}

export const PROVIDER_PRESETS: Record<ProviderId, ProviderPreset> = {
  gemini: {
    id: "gemini",
    name: "Google Gemini",
    tagline: "看图挑图极强、速度快，推荐首选",
    protocol: "gemini",
    defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta",
    defaultModel: "gemini-2.5-flash",
    defaultSupportsVision: true,
    suggestedModels: [
      { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash（均衡推荐 · 支持看图）", supportsVision: true },
      { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro（细腻深入 · 支持看图）", supportsVision: true },
      { id: "gemini-2.0-flash", label: "Gemini 2.0 Flash（轻量快速 · 支持看图）", supportsVision: true },
    ],
    keyPlaceholder: "AIzaSy...",
    corsFriendly: true,
    helperNote: "原生支持多图同时分析，代理模式与浏览器直连模式均可使用。",
  },
  openai: {
    id: "openai",
    name: "OpenAI",
    tagline: "中文分寸感稳健，原生多模态",
    protocol: "openai-compatible",
    defaultBaseUrl: "https://api.openai.com/v1",
    defaultModel: "gpt-4.1-mini",
    defaultSupportsVision: true,
    suggestedModels: [
      { id: "gpt-4.1-mini", label: "GPT-4.1 mini（性价比推荐 · 支持看图）", supportsVision: true },
      { id: "gpt-4o-mini", label: "GPT-4o mini（轻量快速 · 支持看图）", supportsVision: true },
      { id: "gpt-4o", label: "GPT-4o（综合细腻 · 支持看图）", supportsVision: true },
      { id: "gpt-4.1", label: "GPT-4.1（长文高理解 · 支持看图）", supportsVision: true },
    ],
    keyPlaceholder: "sk-...",
    corsFriendly: true,
    helperNote: "如使用中转站，可直接修改下方 Base URL。",
  },
  deepseek: {
    id: "deepseek",
    name: "DeepSeek",
    tagline: "中文心理洞察极锐利，仅支持纯文本",
    protocol: "openai-compatible",
    defaultBaseUrl: "https://api.deepseek.com/v1",
    defaultModel: "deepseek-chat",
    defaultSupportsVision: false,
    suggestedModels: [
      { id: "deepseek-chat", label: "DeepSeek V3 (deepseek-chat · 纯文本)", supportsVision: false },
      { id: "deepseek-reasoner", label: "DeepSeek R1 (deepseek-reasoner · 深度推理/纯文本)", supportsVision: false },
    ],
    keyPlaceholder: "sk-...",
    corsFriendly: true,
    helperNote: "DeepSeek 官方接口暂不支持图片输入；上传图片时系统会自动温和降级为仅分析文字，如需看图可切换到 Gemini / OpenAI / 视觉兼容接口。",
  },
  openrouter: {
    id: "openrouter",
    name: "OpenRouter",
    tagline: "一个 Key 自由切换 Claude / Gemini / GPT / Qwen-VL",
    protocol: "openai-compatible",
    defaultBaseUrl: "https://openrouter.ai/api/v1",
    defaultModel: "google/gemini-2.5-flash",
    defaultSupportsVision: true,
    suggestedModels: [
      { id: "google/gemini-2.5-flash", label: "Gemini 2.5 Flash（支持看图）", supportsVision: true },
      { id: "anthropic/claude-sonnet-4", label: "Claude Sonnet 4（活人语感极佳 · 支持看图）", supportsVision: true },
      { id: "openai/gpt-4o-mini", label: "GPT-4o mini（支持看图）", supportsVision: true },
      { id: "qwen/qwen2.5-vl-72b-instruct", label: "Qwen 2.5 VL 72B（中文看图强）", supportsVision: true },
    ],
    keyPlaceholder: "sk-or-v1-...",
    corsFriendly: true,
    helperNote: "非常适合按需切换不同模型比较文风，支持代理与浏览器直连。",
  },
  custom: {
    id: "custom",
    name: "自定义 OpenAI 兼容接口",
    tagline: "适配硅基流动 / 智谱 / 通义 / 中转站 / 本地 Ollama",
    protocol: "openai-compatible",
    defaultBaseUrl: "https://api.siliconflow.cn/v1",
    defaultModel: "Qwen/Qwen2.5-VL-72B-Instruct",
    defaultSupportsVision: true,
    suggestedModels: [
      { id: "Qwen/Qwen2.5-VL-72B-Instruct", label: "硅基流动 Qwen2.5-VL-72B（支持看图）", supportsVision: true },
      { id: "glm-4v-flash", label: "智谱 GLM-4V-Flash（支持看图）", supportsVision: true },
      { id: "qwen-vl-max", label: "通义千问 Qwen-VL-Max（支持看图）", supportsVision: true },
    ],
    keyPlaceholder: "sk-... 或自定义 Token",
    corsFriendly: false,
    helperNote: "填写兼容 /chat/completions 的 Base URL；若接本地 Ollama（http://localhost:11434/v1），可切至浏览器直连或本地运行本应用。",
  },
};

export const IS_STATIC_EXPORT =
  process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";

export const DEFAULT_API_SETTINGS: ApiSettings = {
  provider: "gemini",
  apiKey: "",
  baseUrl: PROVIDER_PRESETS.gemini.defaultBaseUrl,
  model: PROVIDER_PRESETS.gemini.defaultModel,
  supportsVision: PROVIDER_PRESETS.gemini.defaultSupportsVision,
  connectionMode: IS_STATIC_EXPORT ? "direct" : "proxy",
  temperature: 0.7,
};

export function inferModelVisionSupport(
  provider: ProviderId,
  model: string,
  fallback: boolean
): boolean {
  const lower = model.trim().toLowerCase();
  if (!lower) return fallback;
  if (
    lower.includes("deepseek-chat") ||
    lower.includes("deepseek-reasoner") ||
    lower.includes("deepseek-r1") ||
    lower.includes("deepseek-v3")
  ) {
    return false;
  }
  if (
    lower.includes("gemini") ||
    lower.includes("gpt-4o") ||
    lower.includes("gpt-4.1") ||
    lower.includes("gpt-5") ||
    lower.includes("claude-3") ||
    lower.includes("claude-sonnet-4") ||
    lower.includes("claude-opus-4") ||
    lower.includes("-vl") ||
    lower.includes("vision") ||
    lower.includes("glm-4v")
  ) {
    return true;
  }
  return provider === "deepseek" ? false : fallback;
}
