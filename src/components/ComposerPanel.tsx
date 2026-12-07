"use client";

import { useRef, useState } from "react";
import {
  Archive,
  ChevronDown,
  ImagePlus,
  Loader2,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import {
  COPY_PLATFORM_IDS,
  PLATFORM_META,
  SOCIAL_CONTEXT_META,
  WORRY_TAG_IDS,
  WORRY_TAG_META,
  type DraftImage,
  type SocialContextType,
  type TargetPlatformOption,
  type WorryTagId,
} from "@/lib/types";
import { compressImageFile } from "@/lib/media/compress";

interface ComposerPanelProps {
  rawText: string;
  onChangeText: (text: string) => void;
  images: DraftImage[];
  onChangeImages: (images: DraftImage[]) => void;
  worries: WorryTagId[];
  onToggleWorry: (worry: WorryTagId) => void;
  targetPlatforms: TargetPlatformOption[];
  onToggleTargetPlatform: (platform: TargetPlatformOption) => void;
  socialContext: SocialContextType;
  onChangeSocialContext: (ctx: SocialContextType) => void;
  canRunDirectly: boolean;
  isAnalyzing: boolean;
  onAnalyze: () => void;
  onSavePrivateOnly: () => void;
  onOpenSettings: () => void;
}

const MAX_IMAGES = 6;

export function ComposerPanel({
  rawText,
  onChangeText,
  images,
  onChangeImages,
  worries,
  onToggleWorry,
  targetPlatforms,
  onToggleTargetPlatform,
  socialContext,
  onChangeSocialContext,
  canRunDirectly,
  isAnalyzing,
  onAnalyze,
  onSavePrivateOnly,
  onOpenSettings,
}: ComposerPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showExtras, setShowExtras] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);

  const hasContent = Boolean(rawText.trim() || images.length > 0);
  const extraCount =
    worries.length +
    (targetPlatforms.includes("auto") ? 0 : targetPlatforms.length) +
    (socialContext === "mixed_acquaintances" ? 0 : 1);

  async function handleFiles(files: FileList | File[]) {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      setUploadError(`最多附带 ${MAX_IMAGES} 张图。`);
      return;
    }

    setUploadError(null);
    setIsCompressing(true);

    const added: DraftImage[] = [];
    for (const file of fileArray.slice(0, remaining)) {
      try {
        added.push(await compressImageFile(file));
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : "图片处理失败");
      }
    }

    if (added.length > 0) {
      onChangeImages([...images, ...added]);
    }
    setIsCompressing(false);
  }

  function handlePaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const items = e.clipboardData?.items;
    if (!items) return;
    const pastedFiles: File[] = [];
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      if (item.kind === "file" && item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) pastedFiles.push(file);
      }
    }
    if (pastedFiles.length > 0) {
      e.preventDefault();
      void handleFiles(pastedFiles);
    }
  }

  function removeImage(id: string) {
    onChangeImages(images.filter((img) => img.id !== id));
    setUploadError(null);
  }

  return (
    <section
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files?.length) {
          void handleFiles(e.dataTransfer.files);
        }
      }}
      className={`paper-card rounded-[26px] p-5 transition-all duration-300 focus-within:ring-1 focus-within:ring-[var(--accent-blue)]/30 sm:p-6 ${
        isDragging ? "ring-2 ring-[var(--accent-blue)]" : ""
      }`}
    >
      {/* Pure Writing Area */}
      <textarea
        value={rawText}
        onChange={(e) => onChangeText(e.target.value)}
        onPaste={handlePaste}
        rows={5}
        placeholder="写下你想发但有点犹豫的念头，或直接粘贴照片……"
        className="w-full resize-none bg-transparent text-[16px] leading-[1.68] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
      />

      {/* Uploaded Thumbnails */}
      {images.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2.5">
          {images.map((img, idx) => (
            <div
              key={img.id}
              className="relative h-16 w-16 overflow-hidden rounded-2xl bg-[var(--bg-inset)] shadow-xs ring-1 ring-black/[0.06]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.dataUrl}
                alt={img.name}
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-1 left-1 rounded-md bg-black/55 px-1.5 py-0.2 font-mono-code text-[9px] text-white backdrop-blur-sm">
                {idx + 1}
              </span>
              <button
                type="button"
                onClick={() => removeImage(img.id)}
                aria-label={`移除图 ${idx + 1}`}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {uploadError && (
        <p className="mt-2 text-xs text-[var(--accent-vermilion)]">
          {uploadError}
        </p>
      )}

      {/* Optional Collapsed Context Drawer */}
      {showExtras && (
        <div className="mt-4 space-y-3.5 rounded-2xl bg-[var(--bg-inset)] p-4">
          <div>
            <p className="mb-2 text-[11px] font-medium text-[var(--ink-muted)]">
              最顾虑什么（可不选）
            </p>
            <div className="flex flex-wrap gap-1.5">
              {WORRY_TAG_IDS.map((id) => {
                const selected = worries.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onToggleWorry(id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-all active:scale-95 ${
                      selected
                        ? "bg-[var(--accent-blue)] text-white shadow-xs"
                        : "bg-white text-[var(--ink-secondary)] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {WORRY_TAG_META[id].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div>
              <p className="mb-1.5 text-[11px] font-medium text-[var(--ink-muted)]">
                打算发哪里
              </p>
              <div className="flex flex-wrap gap-1">
                {(["auto", ...COPY_PLATFORM_IDS] as TargetPlatformOption[]).map(
                  (opt) => {
                    const selected = targetPlatforms.includes(opt);
                    const label =
                      opt === "auto" ? "帮我定" : PLATFORM_META[opt].shortName;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => onToggleTargetPlatform(opt)}
                        className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                          selected
                            ? "bg-[var(--ink-primary)] text-white"
                            : "bg-white text-[var(--ink-secondary)] shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-[11px] font-medium text-[var(--ink-muted)]">
                受众圈层
              </p>
              <select
                value={socialContext}
                onChange={(e) =>
                  onChangeSocialContext(e.target.value as SocialContextType)
                }
                className="rounded-full bg-white px-3 py-1.5 text-xs text-[var(--ink-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
              >
                {(
                  Object.keys(SOCIAL_CONTEXT_META) as SocialContextType[]
                ).map((key) => (
                  <option key={key} value={key}>
                    {SOCIAL_CONTEXT_META[key].label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Clean Single Action Bar */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3.5">
        <div className="flex items-center gap-1">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) {
                void handleFiles(e.target.files);
                e.target.value = "";
              }
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isCompressing || images.length >= MAX_IMAGES}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-inset)] hover:text-[var(--ink-primary)] disabled:opacity-40"
          >
            {isCompressing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4" />
            )}
            <span>{images.length > 0 ? `图 ${images.length}` : "传图"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowExtras((prev) => !prev)}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              showExtras || extraCount > 0
                ? "bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]"
                : "text-[var(--ink-muted)] hover:bg-[var(--bg-inset)] hover:text-[var(--ink-primary)]"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>
              {extraCount > 0 ? `已补充 ${extraCount}` : "补充顾虑"}
            </span>
            <ChevronDown
              className={`h-3 w-3 transition-transform duration-200 ${
                showExtras ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {hasContent && (
            <button
              type="button"
              onClick={onSavePrivateOnly}
              disabled={isAnalyzing}
              title="不发了，直接存进本地树洞"
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-inset)] hover:text-[var(--ink-primary)]"
            >
              <Archive className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">存树洞</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (!canRunDirectly) {
                onOpenSettings();
                return;
              }
              onAnalyze();
            }}
            disabled={!hasContent || isAnalyzing}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-blue)] px-4.5 py-2 text-xs font-medium text-white shadow-[0_4px_14px_-4px_rgba(0,113,227,0.55)] transition-all hover:bg-[var(--accent-blue-hover)] active:scale-[0.97] disabled:bg-[var(--bg-subtle)] disabled:text-[var(--ink-muted)] disabled:shadow-none"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>评估中</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>帮我看看</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
