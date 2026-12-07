import { describe, expect, it } from "vitest";
import {
  buildAnalyzeSystemPrompt,
  buildAnalyzeUserPrompt,
} from "@/lib/prompts/analyze-prompt";
import { DEFAULT_VOICE_PROFILE } from "@/lib/types";

describe("analyze prompt construction", () => {
  it("injects voice fingerprint, samples, and banned words into user prompt", () => {
    const userPrompt = buildAnalyzeUserPrompt(
      {
        rawText: "今天买了杯拿铁",
        images: [],
        worries: ["showoff", "work_boss"],
        targetPlatforms: ["moments"],
        socialContext: "mixed_acquaintances",
        voiceProfile: {
          ...DEFAULT_VOICE_PROFILE,
          bannedWords: ["绝绝子", "家人们谁懂啊"],
          extractedFingerprint: "偏好极短句，不用感叹号，爱留白。",
          samples: [
            {
              id: "s1",
              platformHint: "朋友圈",
              text: "下雨天懒得出门，煮了碗面。",
              createdAt: 1,
            },
          ],
        },
      },
      { includeImages: false }
    );

    expect(userPrompt).toContain("绝绝子、家人们谁懂啊");
    expect(userPrompt).toContain("偏好极短句，不用感叹号，爱留白。");
    expect(userPrompt).toContain("下雨天懒得出门，煮了碗面。");
    expect(userPrompt).toContain("怕显得装 / 凡尔赛");
  });

  it("includes photoTriage schema only when includeImages is true", () => {
    const withVision = buildAnalyzeSystemPrompt({
      hasImages: true,
      includeImages: true,
    });
    const textOnly = buildAnalyzeSystemPrompt({
      hasImages: true,
      includeImages: false,
    });

    expect(withVision).toContain('"photoTriage"');
    expect(textOnly).not.toContain('"photoTriage"');
  });
});
