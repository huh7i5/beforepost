import { z } from "zod";

export const PLATFORM_IDS = [
  "moments",
  "xiaohongshu",
  "instagram",
  "x",
  "private_vault",
] as const;

export type PlatformId = (typeof PLATFORM_IDS)[number];

export const COPY_PLATFORM_IDS = [
  "moments",
  "xiaohongshu",
  "instagram",
  "x",
] as const;

export type CopyPlatformId = (typeof COPY_PLATFORM_IDS)[number];

export type TargetPlatformOption = "auto" | CopyPlatformId;

export const VERDICT_CODES = ["post", "tweak", "group_only", "hold"] as const;
export type VerdictCode = (typeof VERDICT_CODES)[number];

export const EXPOSURE_LEVELS = ["minimal", "relaxed", "expressive"] as const;
export type ExposureLevel = (typeof EXPOSURE_LEVELS)[number];

export const WORRY_TAG_IDS = [
  "showoff",
  "work_boss",
  "dramatic",
  "no_likes",
  "misunderstood",
  "archive_only",
] as const;
export type WorryTagId = (typeof WORRY_TAG_IDS)[number];

export type SocialContextType =
  | "mixed_acquaintances"
  | "close_friends"
  | "public_strangers";

export type ProviderId =
  | "gemini"
  | "openai"
  | "deepseek"
  | "openrouter"
  | "custom";

export type ConnectionMode = "proxy" | "direct";

export type DraftStatus =
  | "deciding"
  | "posted"
  | "held_back"
  | "archived_private";

export interface DraftImage {
  id: string;
  name: string;
  mimeType: string;
  dataUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export interface VoiceSample {
  id: string;
  platformHint: string;
  text: string;
  createdAt: number;
}

export interface VoiceProfile {
  samples: VoiceSample[];
  punctuationStyle:
    | "minimal_exclaim"
    | "space_breaks"
    | "clean_period"
    | "no_punctuation";
  emojiTolerance: "none" | "max_one" | "normal";
  toneBase: "dry_humor" | "minimal_blank" | "casual_diary" | "sharp_observer";
  bannedWords: string[];
  extractedFingerprint: string;
  updatedAt: number;
}

export interface ApiSettings {
  provider: ProviderId;
  apiKey: string;
  baseUrl: string;
  model: string;
  supportsVision: boolean;
  connectionMode: ConnectionMode;
  temperature: number;
}

export const MetricItemSchema = z.object({
  score: z.coerce.number().min(0).max(100).catch(50),
  reason: z.string().default("暂无补充说明"),
});

export const PhotoTriageItemSchema = z.object({
  index: z.coerce.number().int().min(1).catch(1),
  verdict: z.enum(["cover", "keep", "drop"]).catch("keep"),
  label: z.string().default("可保留"),
  reason: z.string().default("画面自然，可作配图参考。"),
});

export const PhotoTriageSchema = z.object({
  overallSummary: z.string().default("整体视觉氛围比较自然。"),
  textImageFit: z.string().default("图文整体匹配度尚可。"),
  privacyTip: z
    .string()
    .default("发布前留意背景里是否有工牌、门牌号、定位或他人正脸。"),
  items: z.array(PhotoTriageItemSchema).default([]),
});

export const PlatformFitItemSchema = z.object({
  platform: z.enum(PLATFORM_IDS),
  score: z.coerce.number().min(0).max(100).catch(50),
  tag: z.enum(["best", "ok", "caution", "avoid"]).catch("ok"),
  reason: z.string().default("综合语境匹配度一般。"),
  antiCringeTip: z.string().default("保持简短克制，发完就放下手机。"),
});

export const CopyVariantEntrySchema = z.object({
  title: z.string().optional(),
  body: z.string().default(""),
  tags: z.array(z.string()).optional(),
  note: z.string().default("克制自然，不易产生尴尬感。"),
});

export const PlatformCopyBundleSchema = z.object({
  minimal: CopyVariantEntrySchema,
  relaxed: CopyVariantEntrySchema,
  expressive: CopyVariantEntrySchema,
});

export const AudienceReactionSchema = z.object({
  persona: z.string().default("普通好友"),
  roleTag: z.string().default("熟人圈"),
  dwellSeconds: z.string().default("1.8 秒"),
  thought: z.string().default("划过去看了一眼，觉得还挺日常的。"),
  emotionalImpact: z
    .enum(["chill", "positive", "neutral", "spicy"])
    .catch("neutral"),
});

export const AnalysisReportSchema = z.object({
  verdict: z.enum(VERDICT_CODES).catch("tweak"),
  verdictLabel: z.string().default("改改发"),
  verdictHeadline: z
    .string()
    .default("念头本身挺真实，把表达收轻一点会更自在。"),
  untangle: z
    .object({
      realNeed: z
        .string()
        .default("你只是想给这个瞬间留一个有呼吸感的出口。"),
      overthinkingTrap: z
        .string()
        .default("你预设大家会逐字做阅读理解，其实大多数人只会停留两秒。"),
      calmVerdict: z
        .string()
        .default("去掉多余解释，剩下的部分发出去完全不会尴尬。"),
    })
    .default({}),
  metrics: z
    .object({
      cringeRisk: MetricItemSchema.default({ score: 35, reason: "整体分寸感正常。" }),
      showoffIndex: MetricItemSchema.default({ score: 25, reason: "没有明显炫耀感。" }),
      socialFriction: MetricItemSchema.default({ score: 30, reason: "熟人看到不易误读。" }),
      resonanceValue: MetricItemSchema.default({ score: 65, reason: "有真实生活细节。" }),
    })
    .default({}),
  photoTriage: PhotoTriageSchema.optional(),
  platformMatrix: z.array(PlatformFitItemSchema).default([]),
  bestPlatform: z.enum(PLATFORM_IDS).catch("moments"),
  copyVariants: z.object({
    moments: PlatformCopyBundleSchema,
    xiaohongshu: PlatformCopyBundleSchema,
    instagram: PlatformCopyBundleSchema,
    x: PlatformCopyBundleSchema,
  }),
  audienceTheater: z
    .object({
      realityCheck: z
        .string()
        .default(
          "聚光灯效应提醒：你在草稿箱里纠结了 20 分钟，信息流里的大多数人只会花 2 秒滑过。"
        ),
      reactions: z.array(AudienceReactionSchema).default([]),
    })
    .default({}),
  visionDegraded: z.boolean().optional(),
});

export type AnalysisReport = z.infer<typeof AnalysisReportSchema>;
export type CopyVariantEntry = z.infer<typeof CopyVariantEntrySchema>;
export type PlatformCopyBundle = z.infer<typeof PlatformCopyBundleSchema>;
export type PhotoTriage = z.infer<typeof PhotoTriageSchema>;
export type PlatformFitItem = z.infer<typeof PlatformFitItemSchema>;
export type AudienceReaction = z.infer<typeof AudienceReactionSchema>;

export interface DraftRecord {
  id: string;
  createdAt: number;
  updatedAt: number;
  rawText: string;
  images: DraftImage[];
  worries: WorryTagId[];
  targetPlatforms: TargetPlatformOption[];
  socialContext: SocialContextType;
  status: DraftStatus;
  report: AnalysisReport | null;
  isDemo?: boolean;
  demoTitle?: string;
  modelUsed?: string;
}

export interface AnalyzeRequestPayload {
  rawText: string;
  images: Array<{
    name: string;
    mimeType: string;
    dataUrl: string;
  }>;
  worries: WorryTagId[];
  targetPlatforms: TargetPlatformOption[];
  socialContext: SocialContextType;
  voiceProfile: VoiceProfile;
}

export interface RefineRequestPayload {
  platform: CopyPlatformId;
  exposureLevel: ExposureLevel;
  currentCopy: CopyVariantEntry;
  originalThought: string;
  instruction: string;
  voiceProfile: VoiceProfile;
}

export interface VoiceExtractPayload {
  samples: VoiceSample[];
  punctuationStyle: VoiceProfile["punctuationStyle"];
  emojiTolerance: VoiceProfile["emojiTolerance"];
  toneBase: VoiceProfile["toneBase"];
  bannedWords: string[];
}

export const DEFAULT_BANNED_WORDS: string[] = [
  "家人们谁懂啊",
  "绝绝子",
  "狠狠爱住",
  "氛围感拉满",
  "破防了",
  "赋能",
  "治愈系",
  "yyds",
  "宝藏",
  "双向奔赴",
  "松弛感拿捏",
  "仪式感满满",
];

export const DEFAULT_VOICE_PROFILE: VoiceProfile = {
  samples: [],
  punctuationStyle: "minimal_exclaim",
  emojiTolerance: "max_one",
  toneBase: "minimal_blank",
  bannedWords: [...DEFAULT_BANNED_WORDS],
  extractedFingerprint: "",
  updatedAt: 0,
};

export const WORRY_TAG_META: Record<
  WorryTagId,
  { label: string; hint: string }
> = {
  showoff: { label: "怕显得装 / 凡尔赛", hint: "担心被觉得在刻意炫耀" },
  work_boss: { label: "怕领导 / 同事看到", hint: "朋友圈有工作关系怕被解读" },
  dramatic: { label: "怕太矫情", hint: "担心显得无病呻吟或情绪太重" },
  no_likes: { label: "怕没人理很尴尬", hint: "担心发完冷场然后偷偷删掉" },
  misunderstood: { label: "怕被熟人过度解读", hint: "不想引发无谓的追问或八卦" },
  archive_only: { label: "其实只是想留个档", hint: "表达欲很轻，主要是给自己记一笔" },
};

export const PLATFORM_META: Record<
  PlatformId,
  {
    name: string;
    shortName: string;
    vibe: string;
  }
> = {
  moments: {
    name: "微信朋友圈",
    shortName: "朋友圈",
    vibe: "半熟人客厅 · 分寸感与留白第一",
  },
  xiaohongshu: {
    name: "小红书",
    shortName: "小红书",
    vibe: "陌生人经验广场 · 信息/审美/共鸣锚点",
  },
  instagram: {
    name: "Instagram",
    shortName: "Ins",
    vibe: "视觉相册 · 图先说话，字越轻越好",
  },
  x: {
    name: "X (Twitter)",
    shortName: "X",
    vibe: "即时思考流 · 切片观察、冷幽默、低包袱",
  },
  private_vault: {
    name: "仅自己可见 / 树洞",
    shortName: "先存树洞",
    vibe: "安全留档 · 不发也是完整的表达",
  },
};

export const SOCIAL_CONTEXT_META: Record<
  SocialContextType,
  { label: string; desc: string }
> = {
  mixed_acquaintances: {
    label: "熟人很杂（含同事/领导/亲戚）",
    desc: "会重点帮你防职场风险和分组策略",
  },
  close_friends: {
    label: "基本都是朋友 / 小圈子",
    desc: "重点看自然度，减少过度自我审查",
  },
  public_strangers: {
    label: "纯公域陌生人视角",
    desc: "去掉熟人包袱，侧重表达清晰度与路人观感",
  },
};
