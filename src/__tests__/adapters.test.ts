import { describe, expect, it } from "vitest";
import {
  buildGeminiEndpoint,
  buildOpenAiEndpoint,
  buildOpenAiPayload,
  filterVisionReadyImages,
} from "@/lib/llm/adapters";
import { inferModelVisionSupport } from "@/lib/llm/presets";

describe("LLM adapters and vision heuristics", () => {
  it("normalizes Gemini and OpenAI endpoints cleanly", () => {
    expect(
      buildGeminiEndpoint(
        "https://generativelanguage.googleapis.com/v1beta/",
        "models/gemini-2.5-flash"
      )
    ).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"
    );

    expect(buildOpenAiEndpoint("https://api.openai.com/v1/")).toBe(
      "https://api.openai.com/v1/chat/completions"
    );
    expect(
      buildOpenAiEndpoint("https://api.openai.com/v1/chat/completions")
    ).toBe("https://api.openai.com/v1/chat/completions");
  });

  it("filters out non-raster SVG demo images before sending to vision APIs", () => {
    const filtered = filterVisionReadyImages([
      {
        name: "demo.svg",
        mimeType: "image/svg+xml",
        dataUrl: "data:image/svg+xml;charset=utf-8,%3Csvg%3E%3C/svg%3E",
      },
      {
        name: "photo.jpg",
        mimeType: "image/jpeg",
        dataUrl: "data:image/jpeg;base64,/9j/4AAQSkZJRg==",
      },
    ]);

    expect(filtered).toHaveLength(1);
    expect(filtered[0].name).toBe("photo.jpg");
  });

  it("constructs multimodal content array only when raster images exist", () => {
    const textPayload = buildOpenAiPayload({
      model: "deepseek-chat",
      systemPrompt: "sys",
      userPrompt: "hello",
      images: [],
      temperature: 0.7,
      useJsonFormat: true,
      includeTemperature: true,
    });
    expect(
      (textPayload.messages as Array<{ content: unknown }>)[1].content
    ).toBe("hello");

    const visionPayload = buildOpenAiPayload({
      model: "gpt-4o-mini",
      systemPrompt: "sys",
      userPrompt: "hello",
      images: [
        {
          name: "p.jpg",
          mimeType: "image/jpeg",
          dataUrl: "data:image/jpeg;base64,AAA",
        },
      ],
      temperature: 0.7,
      useJsonFormat: true,
      includeTemperature: true,
    });
    const userContent = (
      visionPayload.messages as Array<{ content: unknown }>
    )[1].content;
    expect(Array.isArray(userContent)).toBe(true);
    expect((userContent as unknown[]).length).toBe(2);
  });

  it("infers vision capabilities accurately across known models", () => {
    expect(inferModelVisionSupport("deepseek", "deepseek-chat", true)).toBe(
      false
    );
    expect(inferModelVisionSupport("deepseek", "deepseek-reasoner", true)).toBe(
      false
    );
    expect(inferModelVisionSupport("gemini", "gemini-2.5-flash", false)).toBe(
      true
    );
    expect(
      inferModelVisionSupport("custom", "Qwen/Qwen2.5-VL-72B-Instruct", false)
    ).toBe(true);
  });
});
