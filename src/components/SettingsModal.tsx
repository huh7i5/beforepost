"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  X,
} from "lucide-react";
import type { ApiSettings, ProviderId } from "@/lib/types";
import {
  inferModelVisionSupport,
  IS_STATIC_EXPORT,
  PROVIDER_PRESETS,
} from "@/lib/llm/presets";
import { testModelConnection } from "@/lib/llm/client";

interface SettingsModalProps {
  open: boolean;
  settings: ApiSettings;
  serverManaged: boolean;
  serverProviderLabel?: string;
  onClose: () => void;
  onSave: (next: ApiSettings) => void;
}

const PROVIDER_ORDER: Array<{ id: ProviderId; short: string }> = [
  { id: "gemini", short: "Gemini" },
  { id: "openai", short: "OpenAI" },
  { id: "deepseek", short: "DeepSeek" },
  { id: "openrouter", short: "OpenRouter" },
  { id: "custom", short: "自定义" },
];

export function SettingsModal({
  open,
  settings,
  serverManaged,
  serverProviderLabel,
  onClose,
  onSave,
}: SettingsModalProps) {
  const [draft, setDraft] = useState<ApiSettings>(settings);
  const [showKey, setShowKey] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(
    settings.provider === "custom"
  );
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const preset = PROVIDER_PRESETS[draft.provider];

  function selectProvider(provider: ProviderId) {
    const nextPreset = PROVIDER_PRESETS[provider];
    setDraft((prev) => ({
      ...prev,
      provider,
      baseUrl: nextPreset.defaultBaseUrl,
      model: nextPreset.defaultModel,
      supportsVision: nextPreset.defaultSupportsVision,
    }));
    if (provider === "custom") {
      setShowAdvanced(true);
    }
    setTestResult(null);
  }

  async function handleTest() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await testModelConnection(draft);
      setTestResult({
        ok: true,
        message: `${res.message}（${res.latencyMs}ms）`,
      });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : "连接失败。",
      });
    } finally {
      setTesting(false);
    }
  }

  function handleSave() {
    onSave({
      ...draft,
      apiKey: draft.apiKey.trim(),
      baseUrl: draft.baseUrl.trim(),
      model: draft.model.trim(),
    });
    onClose();
  }

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="paper-card animate-editorial-in max-h-[88vh] w-full max-w-md overflow-y-auto rounded-[28px] bg-white/95 p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2
            id="settings-modal-title"
            className="font-editorial text-lg font-semibold text-[var(--ink-primary)]"
          >
            模型设置
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--bg-inset)] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {serverManaged && (
          <p className="mt-3 rounded-2xl bg-[var(--accent-sage-soft)] px-3.5 py-2.5 text-xs text-[var(--accent-sage)]">
            已开启免配置模式（{serverProviderLabel || "默认模型"}），不填 Key 也可直接用。
          </p>
        )}

        {/* Step 1: Pick Provider */}
        <div className="mt-5">
          <p className="mb-2 text-xs font-medium text-[var(--ink-secondary)]">
            1. 选择服务商
          </p>
          <div className="flex flex-wrap gap-1.5">
            {PROVIDER_ORDER.map((item) => {
              const active = draft.provider === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectProvider(item.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all active:scale-95 ${
                    active
                      ? "bg-[var(--ink-primary)] text-white shadow-xs"
                      : "bg-[var(--bg-inset)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {item.short}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Paste Key */}
        <div className="mt-4">
          <label
            htmlFor="bp-api-key"
            className="mb-2 block text-xs font-medium text-[var(--ink-secondary)]"
          >
            2. 粘贴 API Key（仅存在本机浏览器）
          </label>
          <div className="relative">
            <input
              id="bp-api-key"
              type={showKey ? "text" : "password"}
              value={draft.apiKey}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, apiKey: e.target.value }))
              }
              placeholder={preset.keyPlaceholder}
              autoComplete="off"
              className="w-full rounded-2xl bg-[var(--bg-inset)] py-2.5 pl-4 pr-10 font-mono-code text-xs text-[var(--ink-primary)] transition-colors focus:bg-white focus:ring-1 focus:ring-[var(--accent-blue)]/40"
            />
            <button
              type="button"
              onClick={() => setShowKey((prev) => !prev)}
              aria-label={showKey ? "隐藏 Key" : "显示 Key"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              {showKey ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {draft.provider === "deepseek" && (
            <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
              提示：DeepSeek 仅分析文字，如需看图挑图建议选 Gemini 或 OpenAI。
            </p>
          )}
        </div>

        {/* Collapsed Advanced Drawer */}
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <span>高级选项（换模型 / 中转地址 / 浏览器直连）</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                showAdvanced ? "rotate-180" : ""
              }`}
            />
          </button>

          {showAdvanced && (
            <div className="mt-3 space-y-3 rounded-2xl bg-[var(--bg-inset)] p-4">
              <div>
                <label
                  htmlFor="bp-model-id"
                  className="mb-1 block text-[11px] font-medium text-[var(--ink-muted)]"
                >
                  模型名称
                </label>
                <input
                  id="bp-model-id"
                  type="text"
                  value={draft.model}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDraft((prev) => ({
                      ...prev,
                      model: val,
                      supportsVision: inferModelVisionSupport(
                        prev.provider,
                        val,
                        prev.supportsVision
                      ),
                    }));
                  }}
                  className="w-full rounded-xl bg-white px-3 py-2 font-mono-code text-xs text-[var(--ink-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                />
                <div className="mt-2 flex flex-wrap gap-1">
                  {preset.suggestedModels.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          model: m.id,
                          supportsVision: m.supportsVision,
                        }))
                      }
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                        draft.model === m.id
                          ? "bg-[var(--ink-primary)] text-white"
                          : "bg-white text-[var(--ink-secondary)]"
                      }`}
                    >
                      {m.id}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="bp-base-url"
                  className="mb-1 block text-[11px] font-medium text-[var(--ink-muted)]"
                >
                  Base URL
                </label>
                <input
                  id="bp-base-url"
                  type="url"
                  value={draft.baseUrl}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, baseUrl: e.target.value }))
                  }
                  className="w-full rounded-xl bg-white px-3 py-2 font-mono-code text-xs text-[var(--ink-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                {IS_STATIC_EXPORT ? (
                  <span className="text-[11px] text-[var(--ink-muted)]">
                    纯静态部署 · 浏览器直连模型接口
                  </span>
                ) : (
                  <div className="apple-segment-track inline-flex">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          connectionMode: "proxy",
                        }))
                      }
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        draft.connectionMode === "proxy"
                          ? "apple-segment-active"
                          : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      代理防跨域
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          connectionMode: "direct",
                        }))
                      }
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        draft.connectionMode === "direct"
                          ? "apple-segment-active"
                          : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      浏览器直连
                    </button>
                  </div>
                )}

                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                  <input
                    type="checkbox"
                    checked={draft.supportsVision}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        supportsVision: e.target.checked,
                      }))
                    }
                    className="accent-[var(--accent-blue)]"
                  />
                  <span>支持看图</span>
                </label>
              </div>
            </div>
          )}
        </div>

        {testResult && (
          <p
            className={`mt-3 flex items-center gap-1.5 text-xs ${
              testResult.ok
                ? "text-[var(--accent-sage)]"
                : "text-[var(--accent-vermilion)]"
            }`}
          >
            {testResult.ok && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
            <span>{testResult.message}</span>
          </p>
        )}

        {/* Footer */}
        <div className="mt-6 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => void handleTest()}
            disabled={testing || !draft.apiKey.trim()}
            className="text-xs font-medium text-[var(--accent-blue)] hover:underline disabled:text-[var(--ink-muted)] disabled:no-underline"
          >
            {testing ? (
              <span className="inline-flex items-center gap-1">
                <Loader2 className="h-3 w-3 animate-spin" />
                测试中…
              </span>
            ) : (
              "测一下连通"
            )}
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="rounded-full bg-[var(--accent-blue)] px-5 py-2 text-xs font-medium text-white shadow-[0_4px_12px_-4px_rgba(0,113,227,0.5)] transition-all hover:bg-[var(--accent-blue-hover)] active:scale-95"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
}
