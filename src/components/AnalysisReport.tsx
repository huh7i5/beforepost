"use client";

import { useEffect, useState } from "react";
import { ChevronRight, EyeOff, Loader2 } from "lucide-react";
import {
  PLATFORM_META,
  type AnalysisReport as AnalysisReportType,
  type CopyPlatformId,
  type CopyVariantEntry,
  type DraftImage,
  type DraftStatus,
  type ExposureLevel,
  type PlatformFitItem,
} from "@/lib/types";
import { VerdictStampCard } from "@/components/VerdictStampCard";
import { CopywritingStudio } from "@/components/CopywritingStudio";

interface AnalysisReportProps {
  report: AnalysisReportType | null;
  images: DraftImage[];
  status: DraftStatus;
  isDemo?: boolean;
  isAnalyzing: boolean;
  errorMessage: string | null;
  canRunDirectly: boolean;
  onUpdateStatus: (status: DraftStatus) => void;
  onOpenSettings: () => void;
  onRefine: (params: {
    platform: CopyPlatformId;
    exposureLevel: ExposureLevel;
    currentCopy: CopyVariantEntry;
    instruction: string;
  }) => Promise<void>;
}

type DetailTab = "photos" | "platforms" | "untangle" | "audience";

const LOADING_STEPS = [
  "正在拆解顾虑…",
  "正在核对熟人风险与配图…",
  "正在压掉 AI 味，写几版活人话…",
];

const PLATFORM_TAG_LABEL: Record<
  PlatformFitItem["tag"],
  { text: string; className: string }
> = {
  best: {
    text: "推荐",
    className: "bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]",
  },
  ok: {
    text: "可以",
    className: "bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]",
  },
  caution: {
    text: "谨慎",
    className: "bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]",
  },
  avoid: {
    text: "劝退",
    className:
      "bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)]",
  },
};

const PHOTO_VERDICT_BADGE: Record<
  "cover" | "keep" | "drop",
  { className: string; fallback: string }
> = {
  cover: {
    className: "bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]",
    fallback: "首图",
  },
  keep: {
    className: "bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]",
    fallback: "保留",
  },
  drop: {
    className:
      "bg-[var(--accent-vermilion-soft)] text-[var(--accent-vermilion)]",
    fallback: "建议删",
  },
};

export function AnalysisReport({
  report,
  images,
  status,
  isDemo,
  isAnalyzing,
  errorMessage,
  canRunDirectly,
  onUpdateStatus,
  onOpenSettings,
  onRefine,
}: AnalysisReportProps) {
  const [activeCopyPlatform, setActiveCopyPlatform] =
    useState<CopyPlatformId>("moments");
  const [detailTab, setDetailTab] = useState<DetailTab>("platforms");
  const [loadingIdx, setLoadingIdx] = useState(0);

  const hasPhotos = images.length > 0;

  useEffect(() => {
    if (!report) return;
    setActiveCopyPlatform(
      report.bestPlatform === "private_vault" ? "moments" : report.bestPlatform
    );
    setDetailTab(images.length > 0 ? "photos" : "platforms");
  }, [report, images.length]);

  useEffect(() => {
    if (!isAnalyzing) {
      setLoadingIdx(0);
      return;
    }
    const timer = window.setInterval(() => {
      setLoadingIdx((prev) => (prev + 1) % LOADING_STEPS.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [isAnalyzing]);

  if (isAnalyzing) {
    return (
      <section className="paper-card apple-thinking-card flex min-h-[200px] flex-col items-center justify-center rounded-[26px] p-8 text-center">
        <Loader2 className="mb-3 h-6 w-6 animate-spin text-[var(--accent-blue)]" />
        <p className="text-sm font-medium text-[var(--ink-primary)]">
          {LOADING_STEPS[loadingIdx]}
        </p>
      </section>
    );
  }

  if (errorMessage) {
    return (
      <section className="paper-card rounded-[26px] p-6 text-center">
        <p className="text-sm font-medium text-[var(--accent-vermilion)]">
          {errorMessage}
        </p>
        <button
          type="button"
          onClick={onOpenSettings}
          className="mt-4 rounded-full bg-[var(--accent-blue)] px-4 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-blue-hover)]"
        >
          检查模型设置
        </button>
      </section>
    );
  }

  if (!report) return null;

  const tabs: Array<{ id: DetailTab; label: string }> = [
    ...(hasPhotos
      ? [{ id: "photos" as const, label: `挑图 (${images.length})` }]
      : []),
    { id: "platforms", label: "去哪发" },
    { id: "untangle", label: "拆拧巴" },
    { id: "audience", label: "路人怎么想" },
  ];

  const photoItemMap = new Map(
    (report.photoTriage?.items ?? []).map((item) => [item.index, item])
  );

  const sortedPlatforms = [...report.platformMatrix].sort(
    (a, b) => b.score - a.score
  );

  return (
    <div className="space-y-4">
      <VerdictStampCard
        report={report}
        status={status}
        isDemo={isDemo}
        onUpdateStatus={onUpdateStatus}
      />

      <CopywritingStudio
        report={report}
        images={images}
        activePlatform={activeCopyPlatform}
        onChangePlatform={setActiveCopyPlatform}
        canRunDirectly={canRunDirectly}
        onOpenSettings={onOpenSettings}
        onRefine={onRefine}
      />

      {/* Layer 3: Apple Segmented 4-in-1 Details Card */}
      <section className="paper-card animate-editorial-in rounded-[26px] p-5 sm:p-6">
        <div className="apple-segment-track inline-flex flex-wrap items-center">
          {tabs.map((tab) => {
            const active = detailTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDetailTab(tab.id)}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition-all ${
                  active
                    ? "apple-segment-active"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab: Photo Triage */}
        {detailTab === "photos" && hasPhotos && (
          <div className="mt-4 space-y-3.5">
            {report.visionDegraded || !report.photoTriage ? (
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--bg-inset)] p-4 text-xs text-[var(--ink-secondary)]">
                <span className="flex items-center gap-2">
                  <EyeOff className="h-4 w-4 shrink-0 text-[var(--accent-ochre)]" />
                  当前模型为纯文本模式，未看图；换 Gemini / OpenAI 可自动挑图。
                </span>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="shrink-0 font-medium text-[var(--accent-blue)] hover:underline"
                >
                  切换
                </button>
              </div>
            ) : (
              <>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {report.photoTriage.overallSummary}
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  {images.map((img, idx) => {
                    const item = photoItemMap.get(idx + 1);
                    const verdict = item?.verdict ?? "keep";
                    const badge = PHOTO_VERDICT_BADGE[verdict];
                    return (
                      <div
                        key={img.id}
                        className="flex gap-3 rounded-2xl bg-[var(--bg-inset)] p-3"
                      >
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white shadow-xs">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img.dataUrl}
                            alt={img.name}
                            className={`h-full w-full object-cover ${
                              verdict === "drop"
                                ? "opacity-50 grayscale-[35%]"
                                : ""
                            }`}
                          />
                          <span className="absolute left-1 top-1 rounded-md bg-black/55 px-1.5 py-0.2 font-mono-code text-[9px] text-white backdrop-blur-sm">
                            {idx + 1}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${badge.className}`}
                          >
                            {item?.label || badge.fallback}
                          </span>
                          <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                            {item?.reason || "画面自然，可保留。"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                  提醒：{report.photoTriage.privacyTip}
                </p>
              </>
            )}
          </div>
        )}

        {/* Tab: Platform Fit */}
        {detailTab === "platforms" && (
          <div className="mt-3 divide-y divide-[var(--border-hairline)]">
            {sortedPlatforms.map((item) => {
              const meta = PLATFORM_META[item.platform];
              const tag = PLATFORM_TAG_LABEL[item.tag];
              const clickable = item.platform !== "private_vault";
              return (
                <div
                  key={item.platform}
                  onClick={() => {
                    if (clickable) {
                      setActiveCopyPlatform(item.platform as CopyPlatformId);
                    }
                  }}
                  role={clickable ? "button" : undefined}
                  tabIndex={clickable ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (clickable && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      setActiveCopyPlatform(item.platform as CopyPlatformId);
                    }
                  }}
                  className={`py-3.5 transition-opacity ${
                    clickable ? "cursor-pointer hover:opacity-75" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--ink-primary)]">
                        {meta.shortName}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${tag.className}`}
                      >
                        {tag.text}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[var(--ink-muted)]">
                      <span className="font-mono-code text-xs font-medium">
                        {Math.round(item.score)}
                      </span>
                      {clickable && <ChevronRight className="h-3.5 w-3.5" />}
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {item.reason}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
                    防社死：{item.antiCringeTip}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab: Untangle */}
        {detailTab === "untangle" && (
          <div className="mt-4 space-y-3">
            <div className="rounded-2xl bg-[var(--bg-inset)] p-4">
              <p className="text-[11px] font-semibold text-[var(--accent-sage)]">
                你真正想表达的
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--ink-primary)]">
                {report.untangle.realNeed}
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--bg-inset)] p-4">
              <p className="text-[11px] font-semibold text-[var(--accent-vermilion)]">
                脑内放大的顾虑
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--ink-primary)]">
                {report.untangle.overthinkingTrap}
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--bg-inset)] p-4">
              <p className="text-[11px] font-semibold text-[var(--accent-blue)]">
                冷静结论
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--ink-primary)]">
                {report.untangle.calmVerdict}
              </p>
            </div>
          </div>
        )}

        {/* Tab: Audience 3-Second OS */}
        {detailTab === "audience" && (
          <div className="mt-4 space-y-3">
            <p className="rounded-2xl bg-[var(--accent-blue-soft)] px-4 py-3 text-xs leading-relaxed text-[var(--accent-blue)]">
              {report.audienceTheater.realityCheck}
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {report.audienceTheater.reactions.map((item, idx) => (
                <div
                  key={`${item.persona}-${idx}`}
                  className="rounded-2xl bg-[var(--bg-inset)] p-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--ink-primary)]">
                      {item.persona}
                    </span>
                    <span className="rounded-full bg-white/80 px-2 py-0.5 font-mono-code text-[10px] text-[var(--ink-muted)]">
                      {item.dwellSeconds}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    “{item.thought}”
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
