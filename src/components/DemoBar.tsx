"use client";

import { DEMO_SCENARIOS } from "@/lib/demos/scenarios";
import type { DraftRecord } from "@/lib/types";

interface DemoBarProps {
  activeDraftId: string | null;
  onLoadDemo: (demo: DraftRecord) => void;
}

const SHORT_LABELS: Record<string, string> = {
  "demo-late-night-overtime": "深夜加班拍路灯",
  "demo-coffee-machine-flex": "买咖啡机怕像炫耀",
  "demo-workplace-vent": "气得想吐槽开会",
};

export function DemoBar({ activeDraftId, onLoadDemo }: DemoBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--ink-muted)]">
      <span>试试看</span>
      {DEMO_SCENARIOS.map((demo) => {
        const active = activeDraftId === demo.id;
        return (
          <button
            key={demo.id}
            type="button"
            onClick={() => onLoadDemo(demo)}
            className={`rounded-full px-3.5 py-1.5 font-medium transition-all duration-200 active:scale-95 ${
              active
                ? "bg-[var(--ink-primary)] text-white shadow-sm"
                : "bg-white/80 text-[var(--ink-secondary)] shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.05] hover:bg-white hover:text-[var(--ink-primary)]"
            }`}
          >
            {SHORT_LABELS[demo.id] || demo.demoTitle}
          </button>
        );
      })}
    </div>
  );
}
