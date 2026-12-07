"use client";

import {
  Bookmark,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Repeat2,
  Send,
} from "lucide-react";
import type {
  CopyPlatformId,
  CopyVariantEntry,
  DraftImage,
} from "@/lib/types";

interface PlatformMockPreviewProps {
  platform: CopyPlatformId;
  variant: CopyVariantEntry;
  images: DraftImage[];
}

export function PlatformMockPreview({
  platform,
  variant,
  images,
}: PlatformMockPreviewProps) {
  if (platform === "moments") {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-[var(--border-hairline)] bg-white p-4 text-[#191919] shadow-sm">
        <div className="mb-2 flex items-center justify-between border-b border-black/5 pb-2 text-[11px] text-neutral-400">
          <span>微信朋友圈 · 模拟观感</span>
          <span>仅预览，不会发布</span>
        </div>
        <div className="flex gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#2F3A33] font-editorial text-sm font-semibold text-[#F6F2EA]">
            我
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#576B95]">你（预览）</p>
            <p className="mt-1 whitespace-pre-wrap text-[14px] leading-relaxed text-[#191919]">
              {variant.body}
            </p>

            {images.length === 1 && (
              <div className="mt-2.5 max-w-[230px] overflow-hidden rounded-md bg-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={images[0].dataUrl}
                  alt={images[0].name}
                  className="max-h-56 w-full object-cover"
                />
              </div>
            )}

            {images.length > 1 && (
              <div
                className={`mt-2.5 grid gap-1.5 ${
                  images.length === 2 || images.length === 4
                    ? "max-w-[240px] grid-cols-2"
                    : "max-w-[260px] grid-cols-3"
                }`}
              >
                {images.slice(0, 9).map((img) => (
                  <div
                    key={img.id}
                    className="aspect-square overflow-hidden rounded-sm bg-neutral-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.dataUrl}
                      alt={img.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="mt-3 flex items-center justify-between text-[11px] text-neutral-400">
              <span>刚刚</span>
              <span className="rounded bg-neutral-100 px-2 py-0.5 text-neutral-500">
                ••
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (platform === "xiaohongshu") {
    const cover = images[0];
    return (
      <div className="mx-auto max-w-sm overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-white text-[#222] shadow-sm">
        <div className="flex items-center justify-between border-b border-black/5 px-4 py-2.5 text-[11px] text-neutral-400">
          <span>小红书笔记 · 模拟观感</span>
          <span>{images.length > 0 ? `1/${images.length}` : "纯文字卡"}</span>
        </div>

        {cover ? (
          <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cover.dataUrl}
              alt={cover.name}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex aspect-[16/9] items-center justify-center bg-[#F6F2EA] px-6 text-center">
            <p className="font-editorial text-lg font-semibold text-[#1F1D1A]">
              {variant.title || variant.body.slice(0, 26)}
            </p>
          </div>
        )}

        <div className="space-y-2 p-4">
          {variant.title && (
            <h4 className="text-[15px] font-bold leading-snug text-[#1F1D1A]">
              {variant.title}
            </h4>
          )}
          <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-[#333]">
            {variant.body}
          </p>
          {variant.tags && variant.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {variant.tags.map((tag) => (
                <span key={tag} className="text-xs text-[#3C5C88]">
                  #{tag.replace(/^#/, "")}
                </span>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between border-t border-black/5 pt-3 text-neutral-400">
            <span className="text-[11px]">编辑于 刚刚</span>
            <div className="flex items-center gap-3">
              <Heart className="h-4 w-4" />
              <Bookmark className="h-4 w-4" />
              <MessageCircle className="h-4 w-4" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (platform === "instagram") {
    const cover = images[0];
    return (
      <div className="mx-auto max-w-sm overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-white text-[#191919] shadow-sm">
        <div className="flex items-center justify-between px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1F1D1A] font-mono-code text-[11px] text-white">
              you
            </div>
            <span className="text-xs font-semibold">your_handle</span>
          </div>
          <MoreHorizontal className="h-4 w-4 text-neutral-400" />
        </div>

        <div className="aspect-square w-full overflow-hidden bg-[#EFECE6]">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover.dataUrl}
              alt={cover.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center p-8 text-center">
              <p className="font-editorial text-lg text-[#58534B]">
                Instagram 偏重视觉，建议至少配一张自然照片。
              </p>
            </div>
          )}
        </div>

        <div className="space-y-2 p-3.5">
          <div className="flex items-center justify-between text-[#262626]">
            <div className="flex items-center gap-3.5">
              <Heart className="h-4 w-4" />
              <MessageCircle className="h-4 w-4" />
              <Send className="h-4 w-4" />
            </div>
            <Bookmark className="h-4 w-4" />
          </div>
          <p className="whitespace-pre-wrap text-xs leading-relaxed">
            <strong className="mr-1.5 font-semibold">your_handle</strong>
            {variant.body}
          </p>
          {variant.tags && variant.tags.length > 0 && (
            <p className="text-[11px] text-neutral-400">
              {variant.tags.map((t) => `#${t.replace(/^#/, "")}`).join(" ")}
            </p>
          )}
        </div>
      </div>
    );
  }

  // X (Twitter)
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-[var(--border-hairline)] bg-white p-4 text-[#0F1419] shadow-sm">
      <div className="flex gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1F1D1A] font-mono-code text-xs text-white">
          ME
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-bold">你</span>
            <span className="text-neutral-400">@your_handle · 刚刚</span>
          </div>
          <p className="mt-1.5 whitespace-pre-wrap text-[14px] leading-relaxed">
            {variant.body}
          </p>
          {images.length > 0 && (
            <div
              className={`mt-2.5 grid gap-1 overflow-hidden rounded-xl border border-black/10 ${
                images.length === 1 ? "grid-cols-1" : "grid-cols-2"
              }`}
            >
              {images.slice(0, 4).map((img) => (
                <div
                  key={img.id}
                  className="aspect-[16/10] overflow-hidden bg-neutral-100"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.dataUrl}
                    alt={img.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
          <div className="mt-3 flex max-w-[240px] items-center justify-between text-neutral-400">
            <MessageCircle className="h-4 w-4" />
            <Repeat2 className="h-4 w-4" />
            <Heart className="h-4 w-4" />
            <Bookmark className="h-4 w-4" />
          </div>
        </div>
      </div>
    </div>
  );
}
