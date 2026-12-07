"use client";

import { SlidersHorizontal } from "lucide-react";
import type { ApiSettings } from "@/lib/types";

export type AppTab = "studio" | "voice" | "vault";

interface HeaderNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  vaultCount: number;
  apiSettings: ApiSettings;
  serverManaged: boolean;
  onOpenSettings: () => void;
}

export function HeaderNav({
  activeTab,
  onSelectTab,
  vaultCount,
  apiSettings,
  serverManaged,
  onOpenSettings,
}: HeaderNavProps) {
  const ready = Boolean(apiSettings.apiKey.trim()) || serverManaged;

  return (
    <header className="apple-glass-nav sticky top-0 z-30">
      <div className="mx-auto flex h-14 max-w-[740px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* macOS Squircle Brand Mark */}
        <button
          type="button"
          onClick={() => onSelectTab("studio")}
          className="group flex items-center gap-2.5 text-left"
        >
          <span className="apple-squircle flex h-7 w-7 shrink-0 items-center justify-center text-[11px] font-semibold tracking-tight text-white transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
            发?
          </span>
          <span className="font-editorial text-[15px] font-semibold text-[var(--ink-primary)]">
            发不发
          </span>
        </button>

        {/* Apple Segmented Control Navigation */}
        <div className="flex items-center gap-2">
          <nav
            aria-label="主导航"
            className="apple-segment-track flex items-center"
          >
            {(
              [
                { id: "studio", label: "冷静室" },
                { id: "voice", label: "语风" },
                {
                  id: "vault",
                  label: vaultCount > 0 ? `树洞 ${vaultCount}` : "树洞",
                },
              ] as Array<{ id: AppTab; label: string }>
            ).map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-all duration-200 ${
                    active
                      ? "apple-segment-active"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="模型设置"
            title={ready ? "模型已就绪，点击修改" : "配置模型 API Key"}
            className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full bg-white/85 px-2.5 text-xs font-medium text-[var(--ink-secondary)] shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.06] transition-all hover:bg-white hover:text-[var(--ink-primary)] active:scale-95"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                ready ? "bg-[#34C759]" : "bg-[#FF9500]"
              }`}
            />
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {ready ? "模型" : "填 Key"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
