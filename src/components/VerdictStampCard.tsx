"use client";

import { useState } from "react";
import {
  Archive,
  CheckCircle2,
  PauseCircle,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import {
  PLATFORM_META,
  type AnalysisReport,
  type DraftStatus,
  type VerdictCode,
} from "@/lib/types";

interface VerdictStampCardProps {
  report: AnalysisReport;
  status: DraftStatus;
  isDemo?: boolean;
  onUpdateStatus: (status: DraftStatus) => void;
}

const VERDICT_STYLE: Record<
  VerdictCode,
  {
    badgeColor: string;
    badgeBg: string;
    ringColor: string;
    icon: typeof CheckCircle2;
  }
> = {
  post: {
    badgeColor: "text-[var(--accent-sage)]",
    badgeBg: "bg-[var(--accent-sage-soft)]",
    ringColor: "ring-[#34C759]/25",
    icon: CheckCircle2,
  },
  tweak: {
    badgeColor: "text-[var(--accent-ochre)]",
    badgeBg: "bg-[var(--accent-ochre-soft)]",
    ringColor: "ring-[#FF9500]/25",
    icon: SlidersHorizontal,
  },
  group_only: {
    badgeColor: "text-[var(--accent-blue)]",
    badgeBg: "bg-[var(--accent-blue-soft)]",
    ringColor: "ring-[#0071E3]/25",
    icon: Users,
  },
  hold: {
    badgeColor: "text-[var(--accent-vermilion)]",
    badgeBg: "bg-[var(--accent-vermilion-soft)]",
    ringColor: "ring-[#FF3B30]/25",
    icon: PauseCircle,
  },
};

function getDotColor(score: number, invertPositive = false): string {
  if (invertPositive) {
    if (score >= 70) return "bg-[#34C759]";
    if (score >= 45) return "bg-[#FF9500]";
    return "bg-[#8E8E93]";
  }
  if (score >= 70) return "bg-[#FF3B30]";
  if (score >= 40) return "bg-[#FF9500]";
  return "bg-[#34C759]";
}

export function VerdictStampCard({
  report,
  status,
  isDemo,
  onUpdateStatus,
}: VerdictStampCardProps) {
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
  const style = VERDICT_STYLE[report.verdict];
  const VerdictIcon = style.icon;
  const bestMeta = PLATFORM_META[report.bestPlatform];
  const bestScore = report.platformMatrix.find(
    (m) => m.platform === report.bestPlatform
  )?.score;

  const metrics = [
    {
      key: "cringe",
      label: "社死风险",
      score: report.metrics.cringeRisk.score,
      reason: report.metrics.cringeRisk.reason,
      invertPositive: false,
    },
    {
      key: "showoff",
      label: "刻意感",
      score: report.metrics.showoffIndex.score,
      reason: report.metrics.showoffIndex.reason,
      invertPositive: false,
    },
    {
      key: "social",
      label: "熟人敏感",
      score: report.metrics.socialFriction.score,
      reason: report.metrics.socialFriction.reason,
      invertPositive: false,
    },
    {
      key: "resonance",
      label: "共鸣度",
      score: report.metrics.resonanceValue.score,
      reason: report.metrics.resonanceValue.reason,
      invertPositive: true,
    },
  ];

  const activeMetric = metrics.find((m) => m.key === selectedMetric);

  return (
    <article className="paper-card animate-editorial-in rounded-[26px] p-6 sm:p-7">
      {/* Top Meta & Luminous Apple Verdict Pill */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-[var(--bg-inset)] px-3 py-1 font-medium text-[var(--ink-secondary)]">
            最适合 · {bestMeta.shortName}
            {bestScore !== undefined ? ` ${Math.round(bestScore)}分` : ""}
          </span>
          {isDemo && (
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--accent-blue-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent-blue)]">
              示例
            </span>
          )}
        </div>

        {/* Apple Luminous Status Emblem */}
        <div
          className={`verdict-badge animate-stamp-in inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 ring-1 ${style.badgeBg} ${style.badgeColor} ${style.ringColor}`}
        >
          <VerdictIcon className="h-4 w-4" />
          <span className="whitespace-nowrap text-sm font-semibold tracking-tight">
            {report.verdictLabel}
          </span>
        </div>
      </div>

      {/* Apple Display Headline */}
      <h2 className="mt-4 font-editorial text-[21px] font-semibold leading-[1.36] text-[var(--ink-primary)] sm:text-[24px]">
        {report.verdictHeadline}
      </h2>

      {/* Compact Metric Pills (tap to inspect 1-line reason) */}
      <div className="mt-5 flex flex-wrap gap-2">
        {metrics.map((m) => {
          const active = selectedMetric === m.key;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() =>
                setSelectedMetric((prev) => (prev === m.key ? null : m.key))
              }
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
                active
                  ? "bg-[var(--ink-primary)] text-white shadow-xs"
                  : "bg-[var(--bg-inset)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  active
                    ? "bg-white"
                    : getDotColor(m.score, m.invertPositive)
                }`}
              />
              <span>{m.label}</span>
              <span className="font-mono-code font-semibold">
                {Math.round(m.score)}
              </span>
            </button>
          );
        })}
      </div>

      {activeMetric && (
        <p className="animate-editorial-in mt-3 rounded-2xl bg-[var(--bg-inset)] px-4 py-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
          <strong className="font-semibold text-[var(--ink-primary)]">
            {activeMetric.label} {Math.round(activeMetric.score)} ·{" "}
          </strong>
          {activeMetric.reason}
        </p>
      )}

      {/* Subtle Decision Strip */}
      <div className="mt-5 flex flex-wrap items-center justify-end gap-1.5 border-t border-[var(--border-hairline)] pt-4">
        {(
          [
            { id: "archived_private", label: "存树洞", icon: Archive },
            { id: "held_back", label: "不发了", icon: PauseCircle },
            { id: "posted", label: "已发", icon: CheckCircle2 },
          ] as Array<{
            id: DraftStatus;
            label: string;
            icon: typeof Archive;
          }>
        ).map((btn) => {
          const Icon = btn.icon;
          const active = status === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => onUpdateStatus(btn.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
                active
                  ? "bg-[var(--ink-primary)] text-white"
                  : "text-[var(--ink-muted)] hover:bg-[var(--bg-inset)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{btn.label}</span>
            </button>
          );
        })}
      </div>
    </article>
  );
}
