import React, { useEffect, useMemo, useState } from 'react';
import {
  Map,
  BookOpen,
  MessageSquare,
  FileSearch,
  Layers,
  KeyRound,
  BookMarked,
  CheckCircle2,
} from 'lucide-react';
import {
  ApiConfig,
  DictEntry,
  GlossaryCategoryId,
  InquiryAnalysisResult,
  LearningProgress,
  RoleplayScenario,
  SavedExpression,
  TabId,
  TermCard,
} from './types';
import {
  clearApiConfig,
  loadApiConfig,
  loadProgress,
  saveApiConfig,
  saveProgress,
} from './services/storage';
import { BUILTIN_TERMS } from './data/glossary';
import { ROLEPLAY_SCENARIOS } from './data/roleplay';
import { ApiConfigModal } from './components/ApiConfigModal';
import { QuickDictDrawer } from './components/QuickDictDrawer';
import { RoadmapView } from './components/RoadmapView';
import { GlossaryView } from './components/GlossaryView';
import { RoleplayView } from './components/RoleplayView';
import { InquiryView } from './components/InquiryView';
import { ReviewBackupView } from './components/ReviewBackupView';

const NAV_ITEMS: Array<{ id: TabId; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'roadmap', label: '30天路线图', shortLabel: '路线图', icon: Map },
  { id: 'glossary', label: '术语与面料库', shortLabel: '术语库', icon: BookOpen },
  { id: 'roleplay', label: 'AI 买家对练', shortLabel: 'AI对练', icon: MessageSquare },
  { id: 'inquiry', label: '询盘解码台', shortLabel: '询盘台', icon: FileSearch },
  { id: 'review', label: '复习与备份', shortLabel: '复习', icon: Layers },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('roadmap');
  const [apiConfig, setApiConfig] = useState<ApiConfig>(() => loadApiConfig());
  const [progress, setProgress] = useState<LearningProgress>(() => loadProgress());

  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [dictOpen, setDictOpen] = useState(false);

  const [glossaryCategory, setGlossaryCategory] = useState<GlossaryCategoryId>('all');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(ROLEPLAY_SCENARIOS[0].id);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const allTerms = useMemo<TermCard[]>(
    () => [...progress.customTerms, ...BUILTIN_TERMS],
    [progress.customTerms]
  );

  const handleSaveApiConfig = (next: ApiConfig) => {
    setApiConfig(next);
    saveApiConfig(next);
  };

  const handleClearApiConfig = () => {
    clearApiConfig();
    setApiConfig((prev) => ({ ...prev, apiKey: '' }));
  };

  const handleToggleDay = (day: number) => {
    setProgress((prev) => {
      const exists = prev.completedDays.includes(day);
      const completedDays = exists
        ? prev.completedDays.filter((d) => d !== day)
        : [...prev.completedDays, day].sort((a, b) => a - b);
      return { ...prev, completedDays };
    });
  };

  const handleToggleStar = (id: string) => {
    setProgress((prev) => {
      const exists = prev.starredTermIds.includes(id);
      return {
        ...prev,
        starredTermIds: exists
          ? prev.starredTermIds.filter((x) => x !== id)
          : [id, ...prev.starredTermIds],
      };
    });
  };

  const handleToggleMaster = (id: string) => {
    setProgress((prev) => {
      const exists = prev.masteredTermIds.includes(id);
      return {
        ...prev,
        masteredTermIds: exists
          ? prev.masteredTermIds.filter((x) => x !== id)
          : [id, ...prev.masteredTermIds],
      };
    });
  };

  const handleAddCustomTerm = (term: TermCard) => {
    setProgress((prev) => ({
      ...prev,
      customTerms: [term, ...prev.customTerms],
    }));
  };

  const handleDeleteCustomTerm = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      customTerms: prev.customTerms.filter((t) => t.id !== id),
      starredTermIds: prev.starredTermIds.filter((x) => x !== id),
      masteredTermIds: prev.masteredTermIds.filter((x) => x !== id),
    }));
  };

  const handleAddCustomScenario = (sc: RoleplayScenario) => {
    setProgress((prev) => ({
      ...prev,
      customScenarios: [sc, ...prev.customScenarios],
    }));
  };

  const handleSaveExpression = (exp: SavedExpression) => {
    setProgress((prev) => ({
      ...prev,
      savedExpressions: [exp, ...prev.savedExpressions],
    }));
  };

  const handleDeleteExpression = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      savedExpressions: prev.savedExpressions.filter((e) => e.id !== id),
    }));
  };

  const handleAddInquiryHistory = (result: InquiryAnalysisResult) => {
    setProgress((prev) => ({
      ...prev,
      inquiryHistory: [result, ...prev.inquiryHistory].slice(0, 20),
    }));
  };

  const handleToggleChecklistItem = (id: string) => {
    setProgress((prev) => {
      const exists = prev.checkedChecklistIds.includes(id);
      return {
        ...prev,
        checkedChecklistIds: exists
          ? prev.checkedChecklistIds.filter((x) => x !== id)
          : [...prev.checkedChecklistIds, id],
      };
    });
  };

  const handleResetChecklistCategory = (ids: string[]) => {
    setProgress((prev) => ({
      ...prev,
      checkedChecklistIds: prev.checkedChecklistIds.filter((x) => !ids.includes(x)),
    }));
  };

  const handleAddDictHistory = (entry: DictEntry) => {
    setProgress((prev) => ({
      ...prev,
      dictHistory: [entry, ...prev.dictHistory.filter((d) => d.en !== entry.en)].slice(0, 30),
    }));
  };

  const hasApiKey = Boolean(apiConfig.apiKey.trim());

  return (
    <div className="min-h-screen bg-[#F3F9FF] text-slate-800 pb-20 md:pb-10">
      {/* Top 3-Segment Navigation Header */}
      <header className="sticky top-0 z-30 border-b border-[#CFE7FB] bg-white/95 backdrop-blur-md safe-top">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:px-5">
          {/* Segment 1: Brand */}
          <button
            type="button"
            onClick={() => setActiveTab('roadmap')}
            className="flex items-center gap-2 text-left shrink-0"
          >
            <img src="./icon.svg" alt="SkyLoom" className="h-8 w-8 rounded-lg shadow-2xs" />
            <div className="leading-tight">
              <div className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900">
                Sky<span className="text-[#0284C7]">Loom</span>
              </div>
              <div className="hidden sm:block text-[10px] font-medium text-slate-500">
                30天全品类服装外贸英文
              </div>
            </div>
          </button>

          {/* Segment 2: Desktop 5-Tab Center Navigation */}
          <nav className="hidden md:flex items-center gap-1 rounded-2xl border border-[#CFE7FB] bg-[#F3F9FF] p-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#0284C7] text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-white hover:text-[#0284C7]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Segment 3: Quick Dict + BYOK API Config */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDictOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-[#0284C7] hover:bg-sky-50"
            >
              <BookMarked className="h-3.5 w-3.5" />
              <span>快查词典</span>
            </button>

            <button
              type="button"
              onClick={() => setApiModalOpen(true)}
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition ${
                hasApiKey
                  ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-[#0284C7] text-white hover:bg-[#0369A1]'
              }`}
            >
              {hasApiKey ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <KeyRound className="h-3.5 w-3.5" />
              )}
              <span>{hasApiKey ? 'API 已配置' : '配置 API'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-3 sm:px-5 pt-4 sm:pt-5">
        {activeTab === 'roadmap' && (
          <RoadmapView
            progress={progress}
            totalTermsCount={allTerms.length}
            onToggleDay={handleToggleDay}
            onJumpToGlossary={(cat) => {
              setGlossaryCategory(cat);
              setActiveTab('glossary');
            }}
            onJumpToRoleplay={(scId) => {
              setSelectedScenarioId(scId);
              setActiveTab('roleplay');
            }}
          />
        )}

        {activeTab === 'glossary' && (
          <GlossaryView
            allTerms={allTerms}
            activeCategory={glossaryCategory}
            onCategoryChange={setGlossaryCategory}
            starredIds={progress.starredTermIds}
            masteredIds={progress.masteredTermIds}
            onToggleStar={handleToggleStar}
            onToggleMaster={handleToggleMaster}
            onAddCustomTerm={handleAddCustomTerm}
            onDeleteCustomTerm={handleDeleteCustomTerm}
            apiConfig={apiConfig}
            onOpenApiModal={() => setApiModalOpen(true)}
          />
        )}

        {activeTab === 'roleplay' && (
          <RoleplayView
            apiConfig={apiConfig}
            onOpenApiModal={() => setApiModalOpen(true)}
            selectedScenarioId={selectedScenarioId}
            onSelectScenario={setSelectedScenarioId}
            customScenarios={progress.customScenarios}
            onAddCustomScenario={handleAddCustomScenario}
            onSaveExpression={handleSaveExpression}
            onIncrementTurns={() =>
              setProgress((prev) => ({
                ...prev,
                totalRoleplayTurns: prev.totalRoleplayTurns + 1,
              }))
            }
          />
        )}

        {activeTab === 'inquiry' && (
          <InquiryView
            apiConfig={apiConfig}
            onOpenApiModal={() => setApiModalOpen(true)}
            history={progress.inquiryHistory}
            onAddHistory={handleAddInquiryHistory}
            checkedChecklistIds={progress.checkedChecklistIds}
            onToggleChecklistItem={handleToggleChecklistItem}
            onResetChecklistCategory={handleResetChecklistCategory}
          />
        )}

        {activeTab === 'review' && (
          <ReviewBackupView
            allTerms={allTerms}
            progress={progress}
            onToggleStar={handleToggleStar}
            onToggleMaster={handleToggleMaster}
            onAddExpression={handleSaveExpression}
            onDeleteExpression={handleDeleteExpression}
            onImportProgress={(next) => setProgress(next)}
          />
        )}
      </main>

      {/* Mobile Bottom 5-Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#CFE7FB] bg-white/95 backdrop-blur-md md:hidden safe-bottom">
        <div className="grid grid-cols-5 h-15">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition ${
                  active ? 'text-[#0284C7]' : 'text-slate-500'
                }`}
              >
                <div
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition ${
                    active ? 'bg-sky-100 text-[#0284C7]' : ''
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Global Modals & Drawers */}
      <ApiConfigModal
        open={apiModalOpen}
        config={apiConfig}
        onClose={() => setApiModalOpen(false)}
        onSave={handleSaveApiConfig}
        onClear={handleClearApiConfig}
      />

      <QuickDictDrawer
        open={dictOpen}
        onClose={() => setDictOpen(false)}
        apiConfig={apiConfig}
        onOpenApiModal={() => {
          setDictOpen(false);
          setApiModalOpen(true);
        }}
        allTerms={allTerms}
        history={progress.dictHistory}
        onAddHistory={handleAddDictHistory}
        onSaveToGlossary={handleAddCustomTerm}
      />
    </div>
  );
}
