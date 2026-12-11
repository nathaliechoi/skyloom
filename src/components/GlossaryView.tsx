import React, { useMemo, useState } from 'react';
import {
  Search,
  Sparkles,
  Volume2,
  Star,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Trash2,
  Filter,
  X,
} from 'lucide-react';
import { ApiConfig, GlossaryCategoryId, TermCard } from '../types';
import { GLOSSARY_CATEGORIES, QUICK_TAGS } from '../data/glossary';
import { speakText } from '../services/audio';
import { generateTermCardWithAI } from '../services/llm';

interface GlossaryViewProps {
  allTerms: TermCard[];
  activeCategory: GlossaryCategoryId;
  onCategoryChange: (cat: GlossaryCategoryId) => void;
  starredIds: string[];
  masteredIds: string[];
  onToggleStar: (id: string) => void;
  onToggleMaster: (id: string) => void;
  onAddCustomTerm: (term: TermCard) => void;
  onDeleteCustomTerm: (id: string) => void;
  apiConfig: ApiConfig;
  onOpenApiModal: () => void;
}

export const GlossaryView: React.FC<GlossaryViewProps> = ({
  allTerms,
  activeCategory,
  onCategoryChange,
  starredIds,
  masteredIds,
  onToggleStar,
  onToggleMaster,
  onAddCustomTerm,
  onDeleteCustomTerm,
  apiConfig,
  onOpenApiModal,
}) => {
  const [searchText, setSearchText] = useState('');
  const [onlyStarred, setOnlyStarred] = useState(false);
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);

  // Top AI Term Generator
  const [aiQuery, setAiQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiNotice, setAiNotice] = useState('');

  const matchesQuery = (t: TermCard, q: string) => {
    if (!q) return true;
    const lower = q.toLowerCase();
    return (
      t.en.toLowerCase().includes(lower) ||
      t.zh.toLowerCase().includes(lower) ||
      t.definition.toLowerCase().includes(lower) ||
      t.exampleEn.toLowerCase().includes(lower) ||
      t.pitfall.toLowerCase().includes(lower) ||
      t.tags.some((tag) => tag.toLowerCase().includes(lower))
    );
  };

  const { filteredTerms, otherCategoryMatchCount } = useMemo(() => {
    const q = searchText.trim();
    const baseFilter = (t: TermCard) => {
      if (onlyStarred && !starredIds.includes(t.id)) return false;
      if (onlyUnmastered && masteredIds.includes(t.id)) return false;
      return matchesQuery(t, q);
    };

    const allMatched = allTerms.filter(baseFilter);
    if (activeCategory === 'all') {
      return { filteredTerms: allMatched, otherCategoryMatchCount: 0 };
    }
    const inCurrent = allMatched.filter((t) => t.category === activeCategory);
    return {
      filteredTerms: inCurrent,
      otherCategoryMatchCount: q ? allMatched.length - inCurrent.length : 0,
    };
  }, [allTerms, activeCategory, searchText, onlyStarred, onlyUnmastered, starredIds, masteredIds]);

  const handleGenerateTerm = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = aiQuery.trim();
    if (!q) return;
    setAiError('');
    setAiNotice('');
    if (!apiConfig.apiKey) {
      setAiError('请先配置 API Key，再使用 AI 深度查词生成专属词卡。');
      return;
    }
    setAiLoading(true);
    try {
      const card = await generateTermCardWithAI(apiConfig, q);
      onAddCustomTerm(card);
      onCategoryChange('all');
      setSearchText(card.en);
      setAiQuery('');
      setAiNotice(`已生成并收录词卡「${card.en} (${card.zh})」！`);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : '生成词卡失败，请重试');
    } finally {
      setAiLoading(false);
    }
  };

  const getCategoryLabel = (catId: string) =>
    GLOSSARY_CATEGORIES.find((c) => c.id === catId)?.shortLabel ?? catId;

  return (
    <div className="space-y-4">
      {/* Top AI Deep Term Generator */}
      <section className="sky-card p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900">
              全品类术语与面料库（{allTerms.length} 条）
            </h1>
            <p className="text-xs text-slate-500">
              覆盖 9 大服装外贸核心分类 · 单词/例句 TTS 朗读 · 顶部 AI 一键生成新词卡
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 font-semibold text-amber-800">
              已收藏 {starredIds.length}
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 font-semibold text-emerald-800">
              已掌握 {masteredIds.length}
            </span>
          </div>
        </div>

        <form onSubmit={handleGenerateTerm} className="mt-3 flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Sparkles className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0284C7]" />
            <input
              type="text"
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              placeholder="AI 深度查词生成词卡：输入任意生僻面料/工艺词（如 醋酸面料 / Mercerized Cotton / 嵌线袋）"
              className="w-full rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] py-2.5 pl-9 pr-3 text-xs sm:text-sm text-slate-800 outline-none focus:border-[#0284C7] focus:bg-white"
            />
          </div>
          <button
            type="submit"
            disabled={aiLoading || !aiQuery.trim()}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0369A1] disabled:opacity-50"
          >
            {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            AI 生成词卡
          </button>
        </form>

        {aiError && (
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <span>{aiError}</span>
            {!apiConfig.apiKey && (
              <button
                type="button"
                onClick={onOpenApiModal}
                className="shrink-0 rounded-lg bg-[#0284C7] px-2.5 py-1 text-[11px] font-semibold text-white"
              >
                配置 API
              </button>
            )}
          </div>
        )}
        {aiNotice && (
          <div className="mt-2.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
            {aiNotice}
          </div>
        )}
      </section>

      {/* Search + Quick Tags + Categories */}
      <section className="sky-card p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="全文检索中英文术语、释义、例句或避坑提示..."
              className="w-full rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] py-2 pl-9 pr-8 text-sm text-slate-800 outline-none focus:border-[#0284C7] focus:bg-white"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => setSearchText('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyStarred((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                onlyStarred
                  ? 'border-amber-400 bg-amber-50 text-amber-800'
                  : 'border-[#CFE7FB] bg-white text-slate-600 hover:bg-sky-50'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${onlyStarred ? 'fill-amber-400 text-amber-500' : ''}`} />
              仅看收藏
            </button>
            <button
              type="button"
              onClick={() => setOnlyUnmastered((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                onlyUnmastered
                  ? 'border-[#0284C7] bg-sky-50 text-[#0284C7]'
                  : 'border-[#CFE7FB] bg-white text-slate-600 hover:bg-sky-50'
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              未掌握
            </button>
          </div>
        </div>

        {/* 14 High-Frequency Quick Tags */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="shrink-0 text-[11px] font-semibold text-slate-400">高频直达：</span>
          {QUICK_TAGS.map((tag) => {
            const active = searchText.toLowerCase() === tag.toLowerCase();
            return (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  if (active) {
                    setSearchText('');
                  } else {
                    setSearchText(tag);
                    onCategoryChange('all');
                  }
                }}
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                  active
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-sky-50 text-sky-800 hover:bg-sky-100'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        {/* 9 Categories + All */}
        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#E6F2FC]">
          {GLOSSARY_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            const count =
              cat.id === 'all'
                ? allTerms.length
                : allTerms.filter((t) => t.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#0284C7] text-white shadow-xs'
                    : 'border border-[#CFE7FB] bg-white text-slate-700 hover:bg-sky-50'
                }`}
              >
                {cat.label}
                <span className={`ml-1 text-[10px] ${active ? 'text-sky-100' : 'text-slate-400'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Cross-Category Match Hint */}
      {otherCategoryMatchCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-300 bg-sky-50 px-4 py-2.5 text-xs text-sky-900">
          <span>
            当前分类下找到 <strong>{filteredTerms.length}</strong> 条，其他分类还有{' '}
            <strong className="text-[#0284C7]">{otherCategoryMatchCount}</strong> 条匹配「{searchText}」的结果。
          </span>
          <button
            type="button"
            onClick={() => onCategoryChange('all')}
            className="rounded-lg bg-[#0284C7] px-3 py-1 text-xs font-semibold text-white hover:bg-[#0369A1]"
          >
            切换到全部分类查看
          </button>
        </div>
      )}

      {/* Term Cards Grid */}
      {filteredTerms.length === 0 ? (
        <div className="sky-card p-8 text-center text-sm text-slate-500">
          没有找到匹配的术语。可以尝试清空筛选，或使用顶部「AI 生成词卡」实时创建专属词卡。
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTerms.map((term) => {
            const isStarred = starredIds.includes(term.id);
            const isMastered = masteredIds.includes(term.id);
            return (
              <article
                key={term.id}
                className={`sky-card flex flex-col justify-between p-4 transition ${
                  isMastered ? 'border-emerald-300/90' : 'hover:border-sky-400'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-[#0284C7]">
                          {getCategoryLabel(term.category)}
                        </span>
                        {term.isCustom && (
                          <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-700">
                            AI/自建
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 text-base font-bold text-slate-900 break-words">
                        {term.en}
                      </h3>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        {term.ipa && <span className="font-mono">{term.ipa}</span>}
                        <button
                          type="button"
                          onClick={() => speakText(term.en, 0.92)}
                          className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-[#0284C7] hover:bg-sky-100"
                        >
                          <Volume2 className="h-3 w-3" />
                          读词
                        </button>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-[#0284C7]">{term.zh}</p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onToggleStar(term.id)}
                        className={`rounded-lg p-1.5 transition ${
                          isStarred
                            ? 'bg-amber-50 text-amber-500'
                            : 'text-slate-400 hover:bg-sky-50 hover:text-amber-500'
                        }`}
                        title={isStarred ? '取消收藏' : '收藏词卡'}
                      >
                        <Star className={`h-4 w-4 ${isStarred ? 'fill-amber-400' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleMaster(term.id)}
                        className={`rounded-lg p-1.5 transition ${
                          isMastered
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'text-slate-400 hover:bg-sky-50 hover:text-emerald-600'
                        }`}
                        title={isMastered ? '已掌握（点击取消）' : '标记已掌握'}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                      {term.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomTerm(term.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="删除自定义词卡"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Definition */}
                  <p className="text-xs leading-relaxed text-slate-700">{term.definition}</p>

                  {/* Example */}
                  <div className="rounded-xl border border-[#E2F1FC] bg-[#F8FBFF] p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        实战例句
                      </span>
                      <button
                        type="button"
                        onClick={() => speakText(term.exampleEn, 0.96)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0284C7] hover:underline"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        听例句
                      </button>
                    </div>
                    <p className="text-xs font-medium leading-relaxed text-slate-900">{term.exampleEn}</p>
                    <p className="text-xs text-slate-600">{term.exampleZh}</p>
                  </div>

                  {/* Amber Pitfall Box */}
                  <div className="pitfall-box flex items-start gap-2 p-2.5 text-[11px] leading-relaxed">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <div>
                      <span className="font-semibold">大货避坑：</span>
                      {term.pitfall}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
