import { PLATFORM_META, type RefineRequestPayload } from "@/lib/types";
import { buildVoiceProfileBlock } from "@/lib/prompts/analyze-prompt";

const LEVEL_NAMES = {
  minimal: "极简克制版（极低存在感、防社死）",
  relaxed: "真实松弛版（像活人说话、自然留白）",
  expressive: "认真表达版（有完整信息量或讨论钩子）",
} as const;

export function buildRefineSystemPrompt(): string {
  return `你是「发不发 · BeforePost」的活人文案微调编辑。
你的任务是根据用户的一句具体微调指令，改写当前平台的这一档文案。
必须遵守：
1. 保持真实活人口吻，坚决拒绝 AI 腔、营销号味和过度鸡汤。
2. 严格遵守用户的个人语风 DNA 与禁词黑名单。
3. 只返回一个合法 JSON 对象，结构严格为：
{
  "title": "可选，仅小红书需要时保留",
  "body": "改写后的正文",
  "tags": ["可选，仅小红书/Ins确实需要时保留克制标签"],
  "note": "一句话说明本次怎么改得更自在（15~35字）"
}`;
}

export function buildRefineUserPrompt(payload: RefineRequestPayload): string {
  return [
    `【目标平台】${PLATFORM_META[payload.platform].name}`,
    `【目标浓度】${LEVEL_NAMES[payload.exposureLevel]}`,
    `【用户最初的原始念头】${payload.originalThought || "（以当前文案为准）"}`,
    `【当前版本】`,
    payload.currentCopy.title ? `标题：${payload.currentCopy.title}` : "",
    `正文：${payload.currentCopy.body}`,
    payload.currentCopy.tags?.length
      ? `标签：${payload.currentCopy.tags.join(" ")}`
      : "",
    "",
    `【本次微调要求】${payload.instruction}`,
    "",
    buildVoiceProfileBlock(payload.voiceProfile),
    "",
    "请直接输出修改后的 JSON 对象。",
  ]
    .filter(Boolean)
    .join("\n");
}
