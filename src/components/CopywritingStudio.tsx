"use client";

import { useState } from "react";
import { Check, Copy, Eye, FileText, Loader2 } from "lucide-react";
import {
  COPY_PLATFORM_IDS,
  PLATFORM_META,
  type AnalysisReport,
  type CopyPlatformId,
  type CopyVariantEntry,
  type DraftImage,
  type ExposureLevel,
} from "@/lib/types";
import { PlatformMockPreview } from "@/components/PlatformMockPreview";

interface CopywritingStudioProps {
  report: AnalysisReport;
  images: DraftImage[];
  activePlatform: CopyPlatformId;
  onChangePlatform: (platform: CopyPlatformId) => void;
  canRunDirectly: boolean;
  onOpenSettings: () => void;
  onRefine: (params: {
    platform: CopyPlatformId;
    exposureLevel: ExposureLevel;
    currentCopy: CopyVariantEntry;
    instruction: string;
  }) => Promise<void>;
}

const EXPOSURE_OPTIONS: Array<{ id: ExposureLevel; label: string }> = [
  { id: "minimal", label: "极简克制" },
  { id: "relaxed", label: "真实松弛" },
  { id: "expressive", label: "认真表达" },
];

const QUICK_CHIPS = ["更淡一点", "再短一半", "加点自嘲"];

export function CopywritingStudio({
  report,
  images,
  activePlatform,
  onChangePlatform,
  canRunDirectly,
  onOpenSettings,
  onRefine,
}: CopywritingStudioProps) {
  const [exposure, setExposure] = useState<ExposureLevel>("relaxed");
  const [viewMode, setViewMode] = useState<"text" | "preview">("text");
  const [copied, setCopied] = useState(false);
  const [customInstruction, setCustomInstruction] = useState("");
  const [isRefining, setIsRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);

  const variant = report.copyVariants[activePlatform][exposure];

  const droppedIndices = new Set(
    (report.photoTriage?.items ?? [])
      .filter((item) => item.verdict === "drop")
      .map((item) => item.index)
  );
  const cleanImages =
    droppedIndices.size > 0
      ? images.filter((_, idx) => !droppedIndices.has(idx + 1))
      : images;

  async function handleCopy() {
    const pieces: string[] = [];
    if (variant.title) pieces.push(variant.title);
    if (variant.body) pieces.push(variant.body);
    if (variant.tags?.length) {
      pieces.push(variant.tags.map((t) => `#${t.replace(/^#/, "")}`).join(" "));
    }
    try {
      await navigator.clipboard.writeText(pieces.join("\n\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  async function triggerRefine(instruction: string) {
    const clean = instruction.trim();
    if (!clean) return;
    if (!canRunDirectly) {
      onOpenSettings();
      return;
    }
    setRefineError(null);
    setIsRefining(true);
    try {
      await onRefine({
        platform: activePlatform,
        exposureLevel: exposure,
        currentCopy: variant,
        instruction: clean,
      });
      setCustomInstruction("");
    } catch (err) {
      setRefineError(err instanceof Error ? err.message : "微调失败。");
    } finally {
      setIsRefining(false);
    }
  }

  return (
    <section className="paper-card animate-editorial-in rounded-[26px] p-5 sm:p-6">
      {/* Compact Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="apple-segment-track flex flex-wrap items-center">
          {COPY_PLATFORM_IDS.map((pid) => {
            const active = activePlatform === pid;
            const isBest = report.bestPlatform === pid;
            return (
              <button
                key={pid}
                type="button"
                onClick={() => onChangePlatform(pid)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
                  active
                    ? "apple-segment-active"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <span>{PLATFORM_META[pid].shortName}</span>
                {isBest && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#34C759]" />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setViewMode((prev) => (prev === "text" ? "preview" : "text"))
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-inset)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] active:scale-95"
          >
            {viewMode === "text" ? (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>预览</span>
              </>
            ) : (
              <>
                <FileText className="h-3.5 w-3.5" />
                <span>文字</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-white transition-all active:scale-95 ${
              copied
                ? "bg-[#248A3D]"
                : "bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-hover)] shadow-[0_3px_10px_-3px_rgba(0,113,227,0.5)]"
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>已复制</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>复制</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Apple Exposure Segmented Control */}
      <div className="mt-4">
        <div className="apple-segment-track inline-flex text-xs">
          {EXPOSURE_OPTIONS.map((opt) => {
            const active = exposure === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setExposure(opt.id)}
                className={`rounded-full px-3.5 py-1 font-medium transition-all ${
                  active
                    ? "apple-segment-active"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clean Copy Surface OR Mock Preview */}
      <div className="relative mt-4">
        {isRefining && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-[20px] bg-white/80 backdrop-blur-sm">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-[var(--ink-primary)] shadow-md ring-1 ring-black/[0.06]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-blue)]" />
              正在轻调语气…
            </span>
          </div>
        )}

        {viewMode === "text" ? (
          <div className="rounded-[20px] bg-[var(--bg-inset)] p-5">
            {variant.title && (
              <h4 className="mb-2 font-editorial text-base font-semibold text-[var(--ink-primary)]">
                {variant.title}
              </h4>
            )}
            <p className="whitespace-pre-wrap text-[15px] leading-[1.7] text-[var(--ink-primary)]">
              {variant.body}
            </p>
            {variant.tags && variant.tags.length > 0 && (
              <p className="mt-3 text-xs font-medium text-[var(--accent-blue)]">
                {variant.tags.map((t) => `#${t.replace(/^#/, "")}`).join("  ")}
              </p>
            )}
            {variant.note && (
              <p className="mt-3.5 border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--ink-muted)]">
                {variant.note}
              </p>
            )}
          </div>
        ) : (
          <div className="rounded-[20px] bg-[var(--bg-inset)] p-4">
            <PlatformMockPreview
              platform={activePlatform}
              variant={variant}
              images={cleanImages}
            />
          </div>
        )}
      </div>

      {/* Ultra-Light Refine Strip */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={isRefining}
              onClick={() => void triggerRefine(chip)}
              className="whitespace-nowrap rounded-full bg-[var(--bg-inset)] px-3 py-1 text-[11px] font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] disabled:opacity-45"
            >
              {chip}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void triggerRefine(customInstruction);
          }}
          className="flex min-w-[180px] flex-1 items-center gap-1.5"
        >
          <input
            type="text"
            value={customInstruction}
            onChange={(e) => setCustomInstruction(e.target.value)}
            placeholder="或直接说怎么改，比如：别提时间"
            className="min-w-0 flex-1 rounded-full bg-[var(--bg-inset)] px-3.5 py-1.5 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors focus:bg-white focus:ring-1 focus:ring-[var(--accent-blue)]/35"
          />
          {customInstruction.trim() && (
            <button
              type="submit"
              disabled={isRefining}
              className="shrink-0 rounded-full bg-[var(--accent-blue)] px-3.5 py-1.5 text-xs font-medium text-white"
            >
              改
            </button>
          )}
        </form>
      </div>

      {refineError && (
        <p className="mt-2 text-xs text-[var(--accent-vermilion)]">
          {refineError}
        </p>
      )}
    </section>
  );
}
