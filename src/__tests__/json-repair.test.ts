import { describe, expect, it } from "vitest";
import {
  extractJsonObject,
  normalizeAnalysisReport,
  parseRefinedCopy,
} from "@/lib/llm/json-repair";

describe("json-repair and analysis normalization", () => {
  it("strips <think> tags and fenced markdown around JSON", () => {
    const raw = `<think>先分析一下用户的顾虑...</think>
\`\`\`json
{
  "verdict": "hold",
  "verdictLabel": "先别发",
  "verdictHeadline": "气头上别发朋友圈，明天再看。",
}
\`\`\``;

    const extracted = extractJsonObject(raw);
    expect(extracted.verdict).toBe("hold");
    expect(extracted.verdictLabel).toBe("先别发");
  });

  it("fills missing copyVariants and guarantees all 5 platforms in platformMatrix", () => {
    const partial = JSON.stringify({
      verdict: "tweak",
      verdictLabel: "改改发",
      verdictHeadline: "收轻一点就很好。",
      bestPlatform: "moments",
      platformMatrix: [
        {
          platform: "moments",
          score: 88,
          tag: "best",
          reason: "熟人场很自然",
          antiCringeTip: "别解释太多",
        },
      ],
      copyVariants: {
        moments: {
          minimal: { body: "晚风不错。", note: "极简自然" },
        },
      },
    });

    const report = normalizeAnalysisReport(partial, {
      originalThought: "今天下班晚风挺舒服的",
      hasImages: false,
      visionDegraded: false,
    });

    expect(report.verdict).toBe("tweak");
    expect(report.platformMatrix).toHaveLength(5);
    expect(
      report.platformMatrix.map((item) => item.platform).sort()
    ).toEqual(["instagram", "moments", "private_vault", "x", "xiaohongshu"]);
    expect(report.copyVariants.moments.minimal.body).toBe("晚风不错。");
    expect(report.copyVariants.x.relaxed.body).toBe("今天下班晚风挺舒服的");
    expect(report.photoTriage).toBeUndefined();
  });

  it("drops hallucinated photoTriage when visionDegraded is true", () => {
    const raw = JSON.stringify({
      verdict: "post",
      verdictLabel: "直接发",
      bestPlatform: "instagram",
      photoTriage: {
        overallSummary: "不应该出现的图片编造",
        textImageFit: "...",
        privacyTip: "...",
        items: [],
      },
      copyVariants: {},
    });

    const report = normalizeAnalysisReport(raw, {
      originalThought: "发张图",
      hasImages: true,
      visionDegraded: true,
    });

    expect(report.visionDegraded).toBe(true);
    expect(report.photoTriage).toBeUndefined();
  });

  it("parses refined copy wrapped in prose", () => {
    const raw = `好的，按你的要求调淡了：
{"body": "今晚风挺凉快。", "note": "去掉了多余情绪词，完全零负担。"}`;
    const refined = parseRefinedCopy(raw);
    expect(refined.body).toBe("今晚风挺凉快。");
    expect(refined.note).toContain("零负担");
  });
});
