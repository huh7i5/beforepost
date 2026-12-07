import type { VoiceExtractPayload } from "@/lib/types";

export function buildVoiceExtractSystemPrompt(): string {
  return `你是「发不发 · BeforePost」的个人语风分析师。
请从用户提供的过往动态样本和表达偏好中，提炼一份高精度的「个人语风指纹」，供后续改写社交文案时精准模仿。
要求：
1. 写给模型和用户本人看都要清晰可读，120~240 字中文。
2. 提炼 4 个维度：句长与断句节奏、用词与情绪温度、自嘲/留白习惯、绝对雷区。
3. 不要空话套话，直接给可执行的具体风格描述。只返回纯文本，不要使用 Markdown 标题。`;
}

export function buildVoiceExtractUserPrompt(
  payload: VoiceExtractPayload
): string {
  const sampleLines = payload.samples
    .map(
      (s, i) =>
        `样本 ${i + 1} [${s.platformHint || "日常"}]：${s.text.trim()}`
    )
    .join("\n");

  return [
    "【用户的历史真实动态样本】",
    sampleLines || "（暂无历史样本，请依据以下偏好生成初版语风指纹）",
    "",
    "【用户的风格设定】",
    `- 标点风格：${payload.punctuationStyle}`,
    `- Emoji 容忍度：${payload.emojiTolerance}`,
    `- 表达底色：${payload.toneBase}`,
    `- 尬词黑名单：${payload.bannedWords.join("、") || "无"}`,
    "",
    "请提炼一段简洁精准的个人语风指纹。",
  ].join("\n");
}
