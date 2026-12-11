import React, { useState } from 'react';
import {
  X,
  Search,
  Volume2,
  Sparkles,
  BookmarkPlus,
  History,
  AlertTriangle,
  Loader2,
  Check,
  BookOpen,
} from 'lucide-react';
import { ApiConfig, DictEntry, TermCard } from '../types';
import { lookupQuickDictWithAI } from '../services/llm';
import { speakText } from '../services/audio';

interface QuickDictDrawerProps {
  open: boolean;
  onClose: () => void;
  apiConfig: ApiConfig;
  onOpenApiModal: () => void;
  allTerms: TermCard[];
  history: DictEntry[];
  onAddHistory: (entry: DictEntry) => void;
  onSaveToGlossary: (term: TermCard) => void;
}

export const QuickDictDrawer: React.FC<QuickDictDrawerProps> = ({
  open,
  onClose,
  apiConfig,
  onOpenApiModal,
  allTerms,
  history,
  onAddHistory,
  onSaveToGlossary,
}) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeEntry, setActiveEntry] = useState<DictEntry | null>(history[0] ?? null);
  const [savedFlag, setSavedFlag] = useState(false);

  if (!open) return null;

  const localMatches = query.trim()
    ? allTerms
        .filter((t) => {
          const q = query.trim().toLowerCase();
          return (
            t.en.toLowerCase().includes(q) ||
            t.zh.toLowerCase().includes(q) ||
            t.tags.some((tag) => tag.toLowerCase().includes(q))
          );
        })
        .slice(0, 4)
    : [];

  const handleLookup = async (word?: string) => {
    const q = (word ?? query).trim();
    if (!q) return;
    setQuery(q);
    setError('');
    setSavedFlag(false);

    if (!apiConfig.apiKey) {
      // Fall back to exact/partial local glossary match if available
      const found = allTerms.find(
        (t) => t.en.toLowerCase().includes(q.toLowerCase()) || t.zh.includes(q)
      );
      if (found) {
        const entry: DictEntry = {
          id: `local-${Date.now()}`,
          query: q,
          en: found.en,
          zh: found.zh,
          ipa: found.ipa,
          partOfSpeech: 'apparel term',
          tradeContext: found.definition,
          exampleEn: found.exampleEn,
          exampleZh: found.exampleZh,
          pitfall: found.pitfall,
          relatedTerms: found.tags,
          createdAt: Date.now(),
        };
        setActiveEntry(entry);
        onAddHistory(entry);
        return;
      }
      setError('未在本地 95+ 词库中找到该词，配置 API Key 后可实时 AI 深度查词。');
      return;
    }

    setLoading(true);
    try {
      const entry = await lookupQuickDictWithAI(apiConfig, q);
      setActiveEntry(entry);
      onAddHistory(entry);
    } catch (err) {
      setError(err instanceof Error ? err.message : '查词失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEntryToGlossary = () => {
    if (!activeEntry) return;
    const newTerm: TermCard = {
      id: `dict-saved-${Date.now()}`,
      category: 'fabrics',
      en: activeEntry.en,
      zh: activeEntry.zh,
      ipa: activeEntry.ipa,
      definition: activeEntry.tradeContext,
      exampleEn: activeEntry.exampleEn,
      exampleZh: activeEntry.exampleZh,
      pitfall: activeEntry.pitfall || '大货确认前请与买手书面核实标准与公差。',
      tags: ['快查收录', ...activeEntry.relatedTerms.slice(0, 2)],
      isCustom: true,
    };
    onSaveToGlossary(newTerm);
    setSavedFlag(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col bg-[#F3F9FF] shadow-2xl border-l border-[#CFE7FB]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#CFE7FB] bg-white px-4 py-3.5 safe-top">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-[#0284C7]">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">外贸快查词典</h2>
              <p className="text-[11px] text-slate-500">任意中英文词汇 · IPA · 语境例句 · 一键入库</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-sky-50 hover:text-slate-700"
            aria-label="关闭词典"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search Input */}
        <div className="border-b border-[#CFE7FB] bg-white p-3.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleLookup();
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="输入任意中/英文，如 压胶 / pilling / 电放..."
                className="w-full rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-[#0284C7] focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#0284C7] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0369A1] disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              查询
            </button>
          </form>

          {/* Instant local suggestions */}
          {localMatches.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {localMatches.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    const entry: DictEntry = {
                      id: `local-${t.id}`,
                      query: t.en,
                      en: t.en,
                      zh: t.zh,
                      ipa: t.ipa,
                      partOfSpeech: '词库直达',
                      tradeContext: t.definition,
                      exampleEn: t.exampleEn,
                      exampleZh: t.exampleZh,
                      pitfall: t.pitfall,
                      relatedTerms: t.tags,
                      createdAt: Date.now(),
                    };
                    setActiveEntry(entry);
                    setSavedFlag(false);
                    setError('');
                  }}
                  className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-medium text-sky-800 hover:bg-sky-100"
                >
                  {t.en} · {t.zh.slice(0, 8)}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {error && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
              <p>{error}</p>
              {!apiConfig.apiKey && (
                <button
                  type="button"
                  onClick={onOpenApiModal}
                  className="mt-2 rounded-lg bg-[#0284C7] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0369A1]"
                >
                  去配置 API Key
                </button>
              )}
            </div>
          )}

          {activeEntry ? (
            <div className="sky-card p-4 space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">{activeEntry.en}</h3>
                    {activeEntry.partOfSpeech && (
                      <span className="rounded-md bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-[#0284C7]">
                        {activeEntry.partOfSpeech}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                    {activeEntry.ipa && <span className="font-mono">{activeEntry.ipa}</span>}
                    <button
                      type="button"
                      onClick={() => speakText(activeEntry.en)}
                      className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[#0284C7] hover:bg-sky-100"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      朗读
                    </button>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#0284C7]">{activeEntry.zh}</p>
                </div>
                <button
                  type="button"
                  onClick={handleSaveEntryToGlossary}
                  disabled={savedFlag}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    savedFlag
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'border border-[#CFE7FB] bg-sky-50 text-[#0284C7] hover:bg-sky-100'
                  }`}
                >
                  {savedFlag ? <Check className="h-3.5 w-3.5" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
                  {savedFlag ? '已收录' : '收录词库'}
                </button>
              </div>

              <div className="rounded-xl bg-[#F8FBFF] border border-[#E2F1FC] p-3 text-xs leading-relaxed text-slate-700">
                <div className="mb-1 font-semibold text-slate-900">外贸实战语境</div>
                {activeEntry.tradeContext}
              </div>

              {activeEntry.exampleEn && (
                <div className="rounded-xl border border-[#CFE7FB] bg-white p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500">高频外贸例句</span>
                    <button
                      type="button"
                      onClick={() => speakText(activeEntry.exampleEn)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0284C7] hover:underline"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      听例句
                    </button>
                  </div>
                  <p className="text-xs font-medium text-slate-900 leading-relaxed">{activeEntry.exampleEn}</p>
                  <p className="text-xs text-slate-600">{activeEntry.exampleZh}</p>
                </div>
              )}

              {activeEntry.pitfall && (
                <div className="pitfall-box flex items-start gap-2 p-3 text-xs leading-relaxed">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div>
                    <span className="font-semibold">大货/译法避坑：</span>
                    {activeEntry.pitfall}
                  </div>
                </div>
              )}

              {activeEntry.relatedTerms.length > 0 && (
                <div>
                  <div className="mb-1.5 text-[11px] font-semibold text-slate-500">关联延伸词（点击续查）</div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeEntry.relatedTerms.map((rt) => (
                      <button
                        key={rt}
                        type="button"
                        onClick={() => void handleLookup(rt)}
                        className="rounded-full border border-[#CFE7FB] bg-white px-2.5 py-1 text-xs text-slate-700 hover:border-[#0284C7] hover:text-[#0284C7]"
                      >
                        {rt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="sky-card p-6 text-center text-xs text-slate-500">
              输入任意服装外贸中英文词汇（如「锁边」「防钻绒」「metamerism」「telex release」），即可获得外贸专属释义、IPA 音标、地道例句与避坑提示。
            </div>
          )}

          {/* History */}
          {history.length > 0 && (
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <History className="h-3.5 w-3.5 text-[#0284C7]" />
                最近查询历史（{history.length}）
              </div>
              <div className="space-y-1.5">
                {history.slice(0, 12).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveEntry(item);
                      setSavedFlag(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-[#CFE7FB] bg-white px-3 py-2 text-left text-xs hover:bg-sky-50"
                  >
                    <span className="font-semibold text-slate-800 truncate pr-2">{item.en}</span>
                    <span className="shrink-0 text-slate-500 truncate max-w-[45%]">{item.zh}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
