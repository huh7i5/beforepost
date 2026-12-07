"use client";

import { useEffect, useState } from "react";
import { PencilLine, RotateCcw } from "lucide-react";
import {
  DEFAULT_VOICE_PROFILE,
  type AnalysisReport as AnalysisReportType,
  type ApiSettings,
  type CopyPlatformId,
  type CopyVariantEntry,
  type DraftImage,
  type DraftRecord,
  type DraftStatus,
  type ExposureLevel,
  type SocialContextType,
  type TargetPlatformOption,
  type VoiceProfile,
  type WorryTagId,
} from "@/lib/types";
import { DEFAULT_API_SETTINGS } from "@/lib/llm/presets";
import {
  clearAllLocalData,
  deleteDraft,
  exportLocalBackup,
  importLocalBackup,
  listDrafts,
  loadApiSettings,
  loadVoiceProfile,
  saveApiSettings,
  saveDraft,
  saveVoiceProfile,
} from "@/lib/storage/db";
import {
  analyzeDraft,
  extractVoiceFingerprint,
  fetchServerStatus,
  refineCopyVariant,
} from "@/lib/llm/client";
import { HeaderNav, type AppTab } from "@/components/HeaderNav";
import { DemoBar } from "@/components/DemoBar";
import { ComposerPanel } from "@/components/ComposerPanel";
import { AnalysisReport } from "@/components/AnalysisReport";
import { VoiceStudioView } from "@/components/VoiceStudioView";
import { VaultView } from "@/components/VaultView";
import { SettingsModal } from "@/components/SettingsModal";

function createDraftId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `draft_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<AppTab>("studio");
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Server zero-config status
  const [serverManaged, setServerManaged] = useState(false);
  const [serverProviderLabel, setServerProviderLabel] = useState<
    string | undefined
  >(undefined);

  // Local State
  const [apiSettings, setApiSettings] =
    useState<ApiSettings>(DEFAULT_API_SETTINGS);
  const [voiceProfile, setVoiceProfile] = useState<VoiceProfile>(
    DEFAULT_VOICE_PROFILE
  );
  const [drafts, setDrafts] = useState<DraftRecord[]>([]);

  // Active Composer & Report State
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [rawText, setRawText] = useState("");
  const [images, setImages] = useState<DraftImage[]>([]);
  const [worries, setWorries] = useState<WorryTagId[]>([]);
  const [targetPlatforms, setTargetPlatforms] = useState<
    TargetPlatformOption[]
  >(["auto"]);
  const [socialContext, setSocialContext] = useState<SocialContextType>(
    "mixed_acquaintances"
  );
  const [activeStatus, setActiveStatus] = useState<DraftStatus>("deciding");
  const [activeReport, setActiveReport] = useState<AnalysisReportType | null>(
    null
  );
  const [activeIsDemo, setActiveIsDemo] = useState(false);
  const [composerExpanded, setComposerExpanded] = useState(true);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setApiSettings(loadApiSettings());
    void (async () => {
      const [loadedDrafts, loadedVoice, srv] = await Promise.all([
        listDrafts(),
        loadVoiceProfile(),
        fetchServerStatus(),
      ]);
      setDrafts(loadedDrafts);
      setVoiceProfile(loadedVoice);
      setServerManaged(srv.serverManaged);
      setServerProviderLabel(srv.providerLabel);
    })();
  }, []);

  const canRunDirectly = Boolean(apiSettings.apiKey.trim()) || serverManaged;

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2600);
  }

  function handleSaveSettings(next: ApiSettings) {
    setApiSettings(next);
    saveApiSettings(next);
    showToast("设置已保存在本机。");
  }

  function handleChangeVoiceProfile(next: VoiceProfile) {
    setVoiceProfile(next);
    void saveVoiceProfile(next);
  }

  function handleToggleWorry(worry: WorryTagId) {
    setWorries((prev) =>
      prev.includes(worry) ? prev.filter((w) => w !== worry) : [...prev, worry]
    );
  }

  function handleToggleTargetPlatform(platform: TargetPlatformOption) {
    if (platform === "auto") {
      setTargetPlatforms(["auto"]);
      return;
    }
    setTargetPlatforms((prev) => {
      const withoutAuto = prev.filter((p) => p !== "auto");
      const exists = withoutAuto.includes(platform);
      const next = exists
        ? withoutAuto.filter((p) => p !== platform)
        : [...withoutAuto, platform];
      return next.length === 0 ? ["auto"] : next;
    });
  }

  function handleResetComposer() {
    setActiveDraftId(null);
    setRawText("");
    setImages([]);
    setWorries([]);
    setTargetPlatforms(["auto"]);
    setSocialContext("mixed_acquaintances");
    setActiveStatus("deciding");
    setActiveReport(null);
    setActiveIsDemo(false);
    setComposerExpanded(true);
    setErrorMessage(null);
  }

  function handleLoadDemo(demo: DraftRecord) {
    setActiveTab("studio");
    setActiveDraftId(demo.id);
    setRawText(demo.rawText);
    setImages(demo.images);
    setWorries(demo.worries);
    setTargetPlatforms(demo.targetPlatforms);
    setSocialContext(demo.socialContext);
    setActiveStatus(demo.status);
    setActiveReport(demo.report);
    setActiveIsDemo(true);
    setComposerExpanded(false);
    setErrorMessage(null);
  }

  function handleOpenSavedDraft(draft: DraftRecord) {
    setActiveTab("studio");
    setActiveDraftId(draft.id);
    setRawText(draft.rawText);
    setImages(draft.images);
    setWorries(draft.worries);
    setTargetPlatforms(draft.targetPlatforms);
    setSocialContext(draft.socialContext);
    setActiveStatus(draft.status);
    setActiveReport(draft.report);
    setActiveIsDemo(false);
    setComposerExpanded(!draft.report);
    setErrorMessage(null);
  }

  async function persistRecord(record: DraftRecord) {
    await saveDraft(record);
    setDrafts(await listDrafts());
  }

  async function handleAnalyze() {
    if (!rawText.trim() && images.length === 0) return;

    setIsAnalyzing(true);
    setErrorMessage(null);
    setComposerExpanded(false);

    try {
      const { report, modelUsed } = await analyzeDraft(apiSettings, {
        rawText,
        images: images.map((img) => ({
          name: img.name,
          mimeType: img.mimeType,
          dataUrl: img.dataUrl,
        })),
        worries,
        targetPlatforms,
        socialContext,
        voiceProfile,
      });

      const now = Date.now();
      const recordId =
        activeDraftId && !activeIsDemo ? activeDraftId : createDraftId();
      const existing = drafts.find((d) => d.id === recordId);

      const nextRecord: DraftRecord = {
        id: recordId,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        rawText,
        images,
        worries,
        targetPlatforms,
        socialContext,
        status: "deciding",
        report,
        isDemo: false,
        modelUsed,
      };

      setActiveDraftId(recordId);
      setActiveReport(report);
      setActiveStatus("deciding");
      setActiveIsDemo(false);
      await persistRecord(nextRecord);
    } catch (err) {
      setComposerExpanded(true);
      setErrorMessage(
        err instanceof Error ? err.message : "评估失败，请检查模型设置。"
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function handleSavePrivateOnly() {
    if (!rawText.trim() && images.length === 0) return;
    const now = Date.now();
    const recordId =
      activeDraftId && !activeIsDemo ? activeDraftId : createDraftId();
    const existing = drafts.find((d) => d.id === recordId);

    const nextRecord: DraftRecord = {
      id: recordId,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      rawText,
      images,
      worries,
      targetPlatforms,
      socialContext,
      status: "archived_private",
      report: activeIsDemo ? null : activeReport,
      isDemo: false,
    };

    setActiveDraftId(recordId);
    setActiveStatus("archived_private");
    setActiveIsDemo(false);
    await persistRecord(nextRecord);
    showToast("已存进树洞，不发也挺好。");
  }

  async function handleUpdateActiveStatus(nextStatus: DraftStatus) {
    setActiveStatus(nextStatus);
    const labelMap: Record<DraftStatus, string> = {
      deciding: "已保存",
      archived_private: "已存进本地树洞",
      held_back: "冷静没发，挺好",
      posted: "已发完结",
    };

    if (!activeDraftId) return;

    const now = Date.now();
    const recordId = activeIsDemo ? createDraftId() : activeDraftId;
    const existing = drafts.find((d) => d.id === recordId);

    const nextRecord: DraftRecord = {
      id: recordId,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      rawText,
      images,
      worries,
      targetPlatforms,
      socialContext,
      status: nextStatus,
      report: activeReport,
      isDemo: false,
    };

    setActiveDraftId(recordId);
    setActiveIsDemo(false);
    await persistRecord(nextRecord);
    showToast(labelMap[nextStatus]);
  }

  async function handleRefineVariant(params: {
    platform: CopyPlatformId;
    exposureLevel: ExposureLevel;
    currentCopy: CopyVariantEntry;
    instruction: string;
  }) {
    if (!activeReport) return;

    const refined = await refineCopyVariant(apiSettings, {
      platform: params.platform,
      exposureLevel: params.exposureLevel,
      currentCopy: params.currentCopy,
      originalThought: rawText,
      instruction: params.instruction,
      voiceProfile,
    });

    const nextReport: AnalysisReportType = {
      ...activeReport,
      copyVariants: {
        ...activeReport.copyVariants,
        [params.platform]: {
          ...activeReport.copyVariants[params.platform],
          [params.exposureLevel]: refined,
        },
      },
    };

    setActiveReport(nextReport);

    if (activeDraftId && !activeIsDemo) {
      const existing = drafts.find((d) => d.id === activeDraftId);
      if (existing) {
        await persistRecord({
          ...existing,
          report: nextReport,
          updatedAt: Date.now(),
        });
      }
    }
  }

  async function handleExtractVoiceFingerprint() {
    const fingerprint = await extractVoiceFingerprint(apiSettings, {
      samples: voiceProfile.samples,
      punctuationStyle: voiceProfile.punctuationStyle,
      emojiTolerance: voiceProfile.emojiTolerance,
      toneBase: voiceProfile.toneBase,
      bannedWords: voiceProfile.bannedWords,
    });

    const next = {
      ...voiceProfile,
      extractedFingerprint: fingerprint,
      updatedAt: Date.now(),
    };
    setVoiceProfile(next);
    await saveVoiceProfile(next);
    showToast("语风指纹已更新。");
  }

  async function handleDeleteVaultDraft(id: string) {
    await deleteDraft(id);
    setDrafts(await listDrafts());
    if (activeDraftId === id) {
      handleResetComposer();
    }
    showToast("已删除。");
  }

  async function handleExportBackup() {
    const bundle = await exportLocalBackup();
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `beforepost-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("已导出本地备份（不含 API Key）。");
  }

  async function handleImportBackup(file: File) {
    const parsed = JSON.parse(await file.text());
    const { draftsCount } = await importLocalBackup(parsed);
    const [loadedDrafts, loadedVoice] = await Promise.all([
      listDrafts(),
      loadVoiceProfile(),
    ]);
    setDrafts(loadedDrafts);
    setVoiceProfile(loadedVoice);
    setApiSettings(loadApiSettings());
    showToast(`已导入 ${draftsCount} 条记录。`);
  }

  async function handleClearAll() {
    await clearAllLocalData();
    setDrafts([]);
    setVoiceProfile({ ...DEFAULT_VOICE_PROFILE });
    setApiSettings({ ...DEFAULT_API_SETTINGS });
    handleResetComposer();
  }

  const showingResult = Boolean(activeReport || isAnalyzing);

  return (
    <div className="flex min-h-screen flex-col">
      <HeaderNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        vaultCount={drafts.length}
        apiSettings={apiSettings}
        serverManaged={serverManaged}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="mx-auto w-full max-w-[680px] flex-1 px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
        {activeTab === "studio" && (
          <div className={showingResult ? "space-y-4" : "space-y-6 pt-8 sm:pt-14"}>
            {/* Apple Keynote-style Calm Landing Title */}
            {!showingResult && (
              <div className="space-y-1.5 text-center">
                <h1 className="font-editorial text-[28px] font-semibold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-[36px]">
                  发之前，先放这儿晾一下。
                </h1>
              </div>
            )}

            {/* Compact Original-Draft Bar when Result is Focused */}
            {showingResult && !composerExpanded ? (
              <div className="flex items-center justify-between gap-3 rounded-full bg-white/85 px-4 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.06] backdrop-blur-md">
                <p className="min-w-0 flex-1 truncate text-xs text-[var(--ink-secondary)]">
                  {rawText.trim() || `已附带 ${images.length} 张照片`}
                </p>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setComposerExpanded(true)}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium text-[var(--accent-blue)] transition-colors hover:bg-[var(--accent-blue-soft)]"
                  >
                    <PencilLine className="h-3.5 w-3.5" />
                    <span>改原稿</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetComposer}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-inset)] hover:text-[var(--ink-primary)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>新一条</span>
                  </button>
                </div>
              </div>
            ) : (
              <ComposerPanel
                rawText={rawText}
                onChangeText={setRawText}
                images={images}
                onChangeImages={setImages}
                worries={worries}
                onToggleWorry={handleToggleWorry}
                targetPlatforms={targetPlatforms}
                onToggleTargetPlatform={handleToggleTargetPlatform}
                socialContext={socialContext}
                onChangeSocialContext={setSocialContext}
                canRunDirectly={canRunDirectly}
                isAnalyzing={isAnalyzing}
                onAnalyze={() => void handleAnalyze()}
                onSavePrivateOnly={() => void handleSavePrivateOnly()}
                onOpenSettings={() => setSettingsOpen(true)}
              />
            )}

            {/* Whisper Demo Row */}
            {!isAnalyzing && (
              <DemoBar
                activeDraftId={activeDraftId}
                onLoadDemo={handleLoadDemo}
              />
            )}

            {/* 3-Layer Compact Report */}
            <AnalysisReport
              report={activeReport}
              images={images}
              status={activeStatus}
              isDemo={activeIsDemo}
              isAnalyzing={isAnalyzing}
              errorMessage={errorMessage}
              canRunDirectly={canRunDirectly}
              onUpdateStatus={(st) => void handleUpdateActiveStatus(st)}
              onOpenSettings={() => setSettingsOpen(true)}
              onRefine={handleRefineVariant}
            />
          </div>
        )}

        {activeTab === "voice" && (
          <VoiceStudioView
            profile={voiceProfile}
            canRunDirectly={canRunDirectly}
            onChangeProfile={handleChangeVoiceProfile}
            onExtractFingerprint={handleExtractVoiceFingerprint}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}

        {activeTab === "vault" && (
          <VaultView
            drafts={drafts}
            onOpenDraft={handleOpenSavedDraft}
            onDeleteDraft={(id) => void handleDeleteVaultDraft(id)}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onClearAll={handleClearAll}
          />
        )}
      </main>

      <footer className="py-6 text-center text-[11px] text-[var(--ink-muted)]">
        草稿与照片仅保存在你的本机浏览器，不上传云端。
      </footer>

      {settingsOpen && (
        <SettingsModal
          open={settingsOpen}
          settings={apiSettings}
          serverManaged={serverManaged}
          serverProviderLabel={serverProviderLabel}
          onClose={() => setSettingsOpen(false)}
          onSave={handleSaveSettings}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1D1D1F]/90 px-4 py-2 text-xs font-medium text-white shadow-xl backdrop-blur-md"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
