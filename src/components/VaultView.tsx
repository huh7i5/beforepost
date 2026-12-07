"use client";

import { useRef, useState } from "react";
import {
  Archive,
  ChevronRight,
  Download,
  Trash2,
  Upload,
} from "lucide-react";
import type { DraftRecord, DraftStatus } from "@/lib/types";

interface VaultViewProps {
  drafts: DraftRecord[];
  onOpenDraft: (draft: DraftRecord) => void;
  onDeleteDraft: (id: string) => void;
  onExportBackup: () => Promise<void>;
  onImportBackup: (file: File) => Promise<void>;
  onClearAll: () => Promise<void>;
}

const STATUS_LABEL: Record<DraftStatus, string> = {
  deciding: "纠结中",
  archived_private: "树洞留档",
  held_back: "冷静没发",
  posted: "已发",
};

function formatDate(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
}

export function VaultView({
  drafts,
  onOpenDraft,
  onDeleteDraft,
  onExportBackup,
  onImportBackup,
  onClearAll,
}: VaultViewProps) {
  const [filter, setFilter] = useState<"all" | DraftStatus>("all");
  const [confirmClear, setConfirmClear] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filtered =
    filter === "all" ? drafts : drafts.filter((d) => d.status === filter);

  async function handleFileImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice(null);
    try {
      await onImportBackup(file);
      setNotice("备份已恢复。");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "导入失败。");
    } finally {
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-5">
      {/* Calm Apple Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 pt-2">
        <div>
          <h1 className="font-editorial text-[26px] font-semibold text-[var(--ink-primary)] sm:text-[30px]">
            本地树洞
          </h1>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            所有念头与照片仅存在本机浏览器，不发也算完整留过档。
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
          <button
            type="button"
            onClick={() => void onExportBackup()}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 transition-colors hover:bg-white hover:text-[var(--ink-primary)]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>导出</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => void handleFileImport(e)}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 transition-colors hover:bg-white hover:text-[var(--ink-primary)]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>导入</span>
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="rounded-full px-3 py-1.5 transition-colors hover:bg-[var(--accent-vermilion-soft)] hover:text-[var(--accent-vermilion)]"
            >
              清空
            </button>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-vermilion-soft)] px-3 py-1 text-[var(--accent-vermilion)]">
              <button
                type="button"
                onClick={async () => {
                  await onClearAll();
                  setConfirmClear(false);
                  setNotice("本机数据已清空。");
                }}
                className="font-semibold underline"
              >
                确认清空
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="text-[var(--ink-muted)]"
              >
                取消
              </button>
            </span>
          )}
        </div>
      </div>

      {notice && (
        <p className="text-xs font-medium text-[var(--accent-sage)]">
          {notice}
        </p>
      )}

      {/* Apple Segmented Filters */}
      <div>
        <div className="apple-segment-track inline-flex flex-wrap">
          {(
            [
              { id: "all", label: `全部 ${drafts.length}` },
              { id: "archived_private", label: "树洞留档" },
              { id: "held_back", label: "冷静没发" },
              { id: "posted", label: "已发" },
            ] as Array<{ id: "all" | DraftStatus; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full px-3.5 py-1 text-xs font-medium transition-all ${
                filter === tab.id
                  ? "apple-segment-active"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Draft List */}
      {filtered.length === 0 ? (
        <div className="paper-card rounded-[26px] py-16 text-center">
          <Archive className="mx-auto h-6 w-6 text-[var(--ink-muted)]" />
          <p className="mt-3 text-sm font-medium text-[var(--ink-secondary)]">
            树洞里现在很安静
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((draft) => (
            <article
              key={draft.id}
              className="paper-card rounded-[22px] p-5 transition-all hover:shadow-[var(--shadow-card-hover)]"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[var(--bg-inset)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                    {STATUS_LABEL[draft.status]}
                  </span>
                  {draft.report && (
                    <span className="text-xs font-semibold text-[var(--ink-primary)]">
                      {draft.report.verdictLabel}
                    </span>
                  )}
                </div>
                <span className="font-mono-code text-[11px]">
                  {formatDate(draft.updatedAt)}
                </span>
              </div>

              <p className="mt-3 line-clamp-2 whitespace-pre-wrap text-sm leading-relaxed text-[var(--ink-primary)]">
                {draft.rawText || "（纯图片草稿）"}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3">
                <button
                  type="button"
                  onClick={() => onDeleteDraft(draft.id)}
                  aria-label="删除"
                  className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] transition-colors hover:text-[var(--accent-vermilion)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>删除</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenDraft(draft)}
                  className="inline-flex items-center gap-0.5 text-xs font-medium text-[var(--accent-blue)] hover:underline"
                >
                  <span>打开查看</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
