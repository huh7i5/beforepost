"use client";

import { useState } from "react";
import {
  ChevronDown,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { type VoiceProfile, type VoiceSample } from "@/lib/types";

interface VoiceStudioViewProps {
  profile: VoiceProfile;
  canRunDirectly: boolean;
  onChangeProfile: (next: VoiceProfile) => void;
  onExtractFingerprint: () => Promise<void>;
  onOpenSettings: () => void;
}

const PUNCTUATION_OPTIONS: Array<{
  id: VoiceProfile["punctuationStyle"];
  label: string;
}> = [
  { id: "minimal_exclaim", label: "少感叹号" },
  { id: "space_breaks", label: "空格留白" },
  { id: "clean_period", label: "标准标点" },
  { id: "no_punctuation", label: "省略标点" },
];

const EMOJI_OPTIONS: Array<{
  id: VoiceProfile["emojiTolerance"];
  label: string;
}> = [
  { id: "none", label: "不用 Emoji" },
  { id: "max_one", label: "最多 1 个" },
  { id: "normal", label: "适量" },
];

const TONE_OPTIONS: Array<{
  id: VoiceProfile["toneBase"];
  label: string;
}> = [
  { id: "minimal_blank", label: "极简留白" },
  { id: "dry_humor", label: "冷幽默" },
  { id: "casual_diary", label: "熟人碎碎念" },
  { id: "sharp_observer", label: "冷静观察" },
];

export function VoiceStudioView({
  profile,
  canRunDirectly,
  onChangeProfile,
  onExtractFingerprint,
  onOpenSettings,
}: VoiceStudioViewProps) {
  const [newSampleText, setNewSampleText] = useState("");
  const [newBannedWord, setNewBannedWord] = useState("");
  const [showPrefs, setShowPrefs] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);

  function addSample() {
    const text = newSampleText.trim();
    if (!text) return;
    const sample: VoiceSample = {
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `vs_${Date.now()}`,
      platformHint: "日常",
      text,
      createdAt: Date.now(),
    };
    onChangeProfile({
      ...profile,
      samples: [sample, ...profile.samples].slice(0, 12),
    });
    setNewSampleText("");
  }

  function removeSample(id: string) {
    onChangeProfile({
      ...profile,
      samples: profile.samples.filter((s) => s.id !== id),
    });
  }

  function addBannedWord() {
    const word = newBannedWord.trim();
    if (!word || profile.bannedWords.includes(word)) {
      setNewBannedWord("");
      return;
    }
    onChangeProfile({
      ...profile,
      bannedWords: [...profile.bannedWords, word],
    });
    setNewBannedWord("");
  }

  async function handleExtract() {
    if (!canRunDirectly) {
      onOpenSettings();
      return;
    }
    setExtractError(null);
    setIsExtracting(true);
    try {
      await onExtractFingerprint();
    } catch (err) {
      setExtractError(err instanceof Error ? err.message : "提炼失败。");
    } finally {
      setIsExtracting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="pt-2 text-center">
        <h1 className="font-editorial text-[26px] font-semibold text-[var(--ink-primary)] sm:text-[30px]">
          记住你的说话风格
        </h1>
        <p className="mt-1.5 text-xs text-[var(--ink-secondary)]">
          贴几条你发过且不尴尬的动态，让改写听起来像你本人（仅存本机）。
        </p>
      </div>

      {/* Main Samples Card */}
      <section className="paper-card rounded-[26px] p-5 sm:p-6">
        <textarea
          value={newSampleText}
          onChange={(e) => setNewSampleText(e.target.value)}
          rows={3}
          placeholder="贴一条你以前发过的朋友圈、小红书或 X……"
          className="w-full resize-none rounded-2xl bg-[var(--bg-inset)] p-4 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors focus:bg-white focus:outline-none focus:ring-1 focus:ring-[var(--accent-blue)]/35"
        />
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-[var(--ink-muted)]">
            已记住 {profile.samples.length} 条样本
          </span>
          <button
            type="button"
            onClick={addSample}
            disabled={!newSampleText.trim()}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-blue)] px-4 py-1.5 text-xs font-medium text-white transition-all hover:bg-[var(--accent-blue-hover)] active:scale-95 disabled:bg-[var(--bg-subtle)] disabled:text-[var(--ink-muted)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>添加</span>
          </button>
        </div>

        {profile.samples.length > 0 && (
          <div className="mt-4 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
            {profile.samples.map((sample) => (
              <div
                key={sample.id}
                className="flex items-start justify-between gap-3 py-3"
              >
                <p className="whitespace-pre-wrap text-xs leading-relaxed text-[var(--ink-primary)]">
                  {sample.text}
                </p>
                <button
                  type="button"
                  onClick={() => removeSample(sample.id)}
                  aria-label="删除样本"
                  className="shrink-0 p-1 text-[var(--ink-muted)] hover:text-[var(--accent-vermilion)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Voice Fingerprint */}
      <section className="paper-card rounded-[26px] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
            语风指纹
          </h2>
          <button
            type="button"
            onClick={() => void handleExtract()}
            disabled={isExtracting}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-blue-soft)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent-blue)] transition-colors hover:bg-[var(--accent-blue)]/15 disabled:opacity-45"
          >
            {isExtracting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            <span>AI 自动提炼</span>
          </button>
        </div>

        <textarea
          value={profile.extractedFingerprint}
          onChange={(e) =>
            onChangeProfile({
              ...profile,
              extractedFingerprint: e.target.value,
            })
          }
          rows={3}
          placeholder="也可直接写一句给 AI 看：比如「短句为主，不用感叹号，讨厌网络热梗和鸡汤」。"
          className="mt-3 w-full resize-none rounded-2xl bg-[var(--bg-inset)] p-4 text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors focus:bg-white focus:outline-none focus:ring-1 focus:ring-[var(--accent-blue)]/35"
        />

        {extractError && (
          <p className="mt-2 text-xs text-[var(--accent-vermilion)]">
            {extractError}
          </p>
        )}

        {/* Collapsed Detail Preferences */}
        <div className="mt-4 border-t border-[var(--border-hairline)] pt-3.5">
          <button
            type="button"
            onClick={() => setShowPrefs((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <span>更多细节偏好（标点 / Emoji / 尬词黑名单）</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                showPrefs ? "rotate-180" : ""
              }`}
            />
          </button>

          {showPrefs && (
            <div className="mt-4 space-y-4">
              <div>
                <p className="mb-1.5 text-[11px] font-medium text-[var(--ink-muted)]">
                  表达底色
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {TONE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChangeProfile({ ...profile, toneBase: opt.id })
                      }
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        profile.toneBase === opt.id
                          ? "bg-[var(--ink-primary)] text-white"
                          : "bg-[var(--bg-inset)] text-[var(--ink-secondary)]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-[11px] font-medium text-[var(--ink-muted)]">
                    标点习惯
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {PUNCTUATION_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onChangeProfile({
                            ...profile,
                            punctuationStyle: opt.id,
                          })
                        }
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          profile.punctuationStyle === opt.id
                            ? "bg-[var(--ink-primary)] text-white"
                            : "bg-[var(--bg-inset)] text-[var(--ink-secondary)]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-[11px] font-medium text-[var(--ink-muted)]">
                    Emoji
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {EMOJI_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onChangeProfile({
                            ...profile,
                            emojiTolerance: opt.id,
                          })
                        }
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          profile.emojiTolerance === opt.id
                            ? "bg-[var(--ink-primary)] text-white"
                            : "bg-[var(--bg-inset)] text-[var(--ink-secondary)]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-medium text-[var(--ink-muted)]">
                  绝对禁用词
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.bannedWords.map((word) => (
                    <span
                      key={word}
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-vermilion-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-vermilion)]"
                    >
                      <span>{word}</span>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeProfile({
                            ...profile,
                            bannedWords: profile.bannedWords.filter(
                              (w) => w !== word
                            ),
                          })
                        }
                        aria-label={`移除 ${word}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addBannedWord();
                  }}
                  className="mt-2.5 flex gap-2"
                >
                  <input
                    type="text"
                    value={newBannedWord}
                    onChange={(e) => setNewBannedWord(e.target.value)}
                    placeholder="加一个你讨厌的词"
                    className="min-w-0 flex-1 rounded-full bg-[var(--bg-inset)] px-3.5 py-1.5 text-xs text-[var(--ink-primary)]"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[var(--ink-primary)] px-3.5 py-1.5 text-xs font-medium text-white"
                  >
                    加入
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
