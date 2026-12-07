import {
  AnalysisReportSchema,
  COPY_PLATFORM_IDS,
  CopyVariantEntrySchema,
  PLATFORM_IDS,
  type AnalysisReport,
  type CopyVariantEntry,
  type PlatformId,
} from "@/lib/types";

function stripThinkingTags(raw: string): string {
  return raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

function extractFencedBlock(text: string): string | null {
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return fenceMatch ? fenceMatch[1].trim() : null;
}

function findBalancedJsonObject(text: string): string | null {
  const start = text.indexOf("{");
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < text.length; i += 1) {
    const ch = text[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0) {
        return text.slice(start, i + 1);
      }
    }
  }

  return null;
}

function removeTrailingCommas(jsonText: string): string {
  return jsonText.replace(/,(\s*[}\]])/g, "$1");
}

export function extractJsonObject(raw: string): Record<string, unknown> {
  const withoutThinking = stripThinkingTags(raw);
  const candidates: string[] = [];

  const fenced = extractFencedBlock(withoutThinking);
  if (fenced) candidates.push(fenced);
  candidates.push(withoutThinking);

  const balanced = findBalancedJsonObject(withoutThinking);
  if (balanced) candidates.push(balanced);

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      try {
        const cleaned = removeTrailingCommas(candidate);
        const parsed = JSON.parse(cleaned);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          return parsed as Record<string, unknown>;
        }
      } catch {
        // try next candidate
      }
    }
  }

  throw new Error("模型返回的内容不是可解析的 JSON 结构，请重试或更换更稳定的模型。");
}

function buildFallbackBundle(fallbackText: string) {
  const clean = fallbackText.trim() || "记录一下此刻。";
  return {
    minimal: {
      body: clean.slice(0, 24),
      note: "极简留白，降低表达压力。",
    },
    relaxed: {
      body: clean,
      note: "保持原本的松弛口吻。",
    },
    expressive: {
      body: clean,
      note: "如需完整展开，可在下方微调。",
    },
  };
}

export function normalizeAnalysisReport(
  rawText: string,
  options: {
    originalThought: string;
    hasImages: boolean;
    visionDegraded: boolean;
  }
): AnalysisReport {
  const parsed = extractJsonObject(rawText);

  const rawCopyVariants =
    parsed.copyVariants && typeof parsed.copyVariants === "object"
      ? (parsed.copyVariants as Record<string, unknown>)
      : {};

  const fallbackBundle = buildFallbackBundle(options.originalThought);
  const normalizedCopyVariants: Record<string, unknown> = {};

  for (const platform of COPY_PLATFORM_IDS) {
    const existing = rawCopyVariants[platform];
    if (existing && typeof existing === "object") {
      const bundle = existing as Record<string, unknown>;
      normalizedCopyVariants[platform] = {
        minimal: bundle.minimal ?? fallbackBundle.minimal,
        relaxed: bundle.relaxed ?? fallbackBundle.relaxed,
        expressive: bundle.expressive ?? fallbackBundle.expressive,
      };
    } else {
      normalizedCopyVariants[platform] = fallbackBundle;
    }
  }

  const candidate = {
    ...parsed,
    copyVariants: normalizedCopyVariants,
    visionDegraded: options.visionDegraded,
  };

  if (!options.hasImages || options.visionDegraded) {
    delete (candidate as Record<string, unknown>).photoTriage;
  }

  const report = AnalysisReportSchema.parse(candidate);

  // Ensure all 5 platforms appear in platformMatrix in a predictable structure
  const byPlatform = new Map(
    report.platformMatrix.map((item) => [item.platform, item])
  );
  const completeMatrix = PLATFORM_IDS.map((platform: PlatformId) => {
    const existing = byPlatform.get(platform);
    if (existing) return existing;
    return {
      platform,
      score: platform === "private_vault" ? 70 : 45,
      tag: (platform === "private_vault" ? "ok" : "caution") as
        | "best"
        | "ok"
        | "caution"
        | "avoid",
      reason:
        platform === "private_vault"
          ? "不想承受任何社交反馈压力时，留给自己看最稳妥。"
          : "模型未单独展开此平台，建议结合自身受众权衡。",
      antiCringeTip:
        platform === "private_vault"
          ? "存进树洞，过两天回头看依然很有意思。"
          : "若决定发这里，把字数再精简三分之一。",
    };
  });

  return {
    ...report,
    platformMatrix: completeMatrix,
    visionDegraded: options.visionDegraded,
  };
}

export function parseRefinedCopy(rawText: string): CopyVariantEntry {
  const parsed = extractJsonObject(rawText);
  return CopyVariantEntrySchema.parse(parsed);
}
