import React, { useMemo, useRef, useState } from 'react';
import {
  RotateCw,
  Volume2,
  Star,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Upload,
  ShieldCheck,
  Plus,
  Trash2,
  Copy,
  Check,
  ArrowLeftRight,
} from 'lucide-react';
import { LearningProgress, SavedExpression, TermCard } from '../types';
import { buildSafeExportPayload, parseSafeImportPayload } from '../services/storage';
import { speakText } from '../services/audio';

interface ReviewBackupViewProps {
  allTerms: TermCard[];
  progress: LearningProgress;
  onToggleStar: (id: string) => void;
  onToggleMaster: (id: string) => void;
  onAddExpression: (exp: SavedExpression) => void;
  onDeleteExpression: (id: string) => void;
  onImportProgress: (next: LearningProgress) => void;
}

export const ReviewBackupView: React.FC<ReviewBackupViewProps> = ({
  allTerms,
  progress,
  onToggleStar,
  onToggleMaster,
  onAddExpression,
  onDeleteExpression,
  onImportProgress,
}) => {
  // Flashcard state
  const [deckMode, setDeckMode] = useState<'all' | 'starred' | 'unmastered'>('unmastered');
  const [direction, setDirection] = useState<'en-zh' | 'zh-en'>('en-zh');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Expressions book state
  const [newEn, setNewEn] = useState('');
  const [newZh, setNewZh] = useState('');
  const [copiedId, setCopiedId] = useState('');

  // Backup import state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupMsg, setBackupMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const deck = useMemo(() => {
    if (deckMode === 'starred') {
      return allTerms.filter((t) => progress.starredTermIds.includes(t.id));
    }
    if (deckMode === 'unmastered') {
      return allTerms.filter((t) => !progress.masteredTermIds.includes(t.id));
    }
    return allTerms;
  }, [allTerms, deckMode, progress.starredTermIds, progress.masteredTermIds]);

  const safeIndex = deck.length > 0 ? cardIndex % deck.length : 0;
  const currentCard = deck[safeIndex] ?? null;

  const handleNext = () => {
    setFlipped(false);
    if (deck.length > 0) setCardIndex((i) => (i + 1) % deck.length);
  };

  const handlePrev = () => {
    setFlipped(false);
    if (deck.length > 0) setCardIndex((i) => (i - 1 + deck.length) % deck.length);
  };

  const handleAddExp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEn.trim()) return;
    onAddExpression({
      id: `exp-manual-${Date.now()}`,
      en: newEn.trim(),
      zh: newZh.trim() || '自定义外贸表达',
      source: '手动收录',
      createdAt: Date.now(),
    });
    setNewEn('');
    setNewZh('');
  };

  const handleExportJson = () => {
    const json = buildSafeExportPayload(progress);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skyloom-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg({
      ok: true,
      text: '已导出学习进度 JSON 备份（严格不含任何 API Key，可安全跨设备迁移）。',
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseSafeImportPayload(text);
      onImportProgress(imported);
      setBackupMsg({
        ok: true,
        text: `成功恢复备份！已同步 ${imported.completedDays.length} 天打卡、${imported.starredTermIds.length} 条收藏与 ${imported.savedExpressions.length} 条地道表达。`,
      });
    } catch (err) {
      setBackupMsg({
        ok: false,
        text: err instanceof Error ? err.message : '导入失败：请确认选择的是 SkyLoom 导出的 JSON 备份文件。',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5">
      {/* Section 1: Bidirectional Flip Flashcards */}
      <section className="sky-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900">双向翻转闪卡复习</h1>
            <p className="text-xs text-slate-500">点击卡片翻转自测 · 支持英→中 / 中→英切换</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDirection((d) => (d === 'en-zh' ? 'zh-en' : 'en-zh'));
              setFlipped(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE7FB] bg-sky-50 px-3 py-1.5 text-xs font-semibold text-[#0284C7] hover:bg-sky-100"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            {direction === 'en-zh' ? '当前：英 → 中' : '当前：中 → 英'}
          </button>
        </div>

        {/* Deck Mode Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all' as const, label: `全部词卡 (${allTerms.length})` },
            { id: 'starred' as const, label: `已收藏 (${progress.starredTermIds.length})` },
            {
              id: 'unmastered' as const,
              label: `未掌握 (${allTerms.length - progress.masteredTermIds.length})`,
            },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setDeckMode(m.id);
                setCardIndex(0);
                setFlipped(false);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                deckMode === m.id
                  ? 'bg-[#0284C7] text-white'
                  : 'border border-[#CFE7FB] bg-white text-slate-700 hover:bg-sky-50'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Flashcard */}
        {currentCard ? (
          <div className="space-y-3">
            <div
              onClick={() => setFlipped((f) => !f)}
              className="perspective-1000 cursor-pointer select-none"
            >
              <div
                className={`relative min-h-[240px] w-full transition-transform duration-500 transform-style-3d ${
                  flipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Front Face */}
                <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#CFE7FB] bg-gradient-to-br from-white to-[#F3F9FF] p-5 sm:p-6">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>
                      第 {safeIndex + 1} / {deck.length} 张
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#0284C7] font-medium">
                      <RotateCw className="h-3.5 w-3.5" />
                      点击翻面看答案
                    </span>
                  </div>

                  <div className="my-auto py-4 text-center space-y-2">
                    {direction === 'en-zh' ? (
                      <>
                        <div className="text-xl sm:text-2xl font-bold text-slate-900">
                          {currentCard.en}
                        </div>
                        {currentCard.ipa && (
                          <div className="font-mono text-xs text-slate-500">{currentCard.ipa}</div>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakText(currentCard.en, 0.92);
                          }}
                          className="mt-2 inline-flex items-center gap-1 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-[#0284C7] hover:bg-sky-200"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          听发音
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="text-xl sm:text-2xl font-bold text-[#0284C7]">
                          {currentCard.zh}
                        </div>
                        <p className="mx-auto max-w-md text-xs text-slate-500">
                          {currentCard.definition}
                        </p>
                      </>
                    )}
                  </div>

                  <div className="text-center text-[11px] text-slate-400">
                    默念外贸英文与避坑点，再点击翻转验证
                  </div>
                </div>

                {/* Back Face */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#0284C7] bg-white p-5 sm:p-6 overflow-y-auto">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base sm:text-lg font-bold text-slate-900">
                        {currentCard.en}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakText(currentCard.exampleEn, 0.95);
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-[#0284C7]"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        听例句
                      </button>
                    </div>
                    <div className="text-sm font-bold text-[#0284C7]">{currentCard.zh}</div>
                    <p className="text-xs text-slate-600">{currentCard.definition}</p>
                    <div className="rounded-xl bg-[#F8FBFF] border border-[#E2F1FC] p-2.5 text-xs">
                      <div className="font-medium text-slate-900">{currentCard.exampleEn}</div>
                      <div className="mt-0.5 text-slate-500">{currentCard.exampleZh}</div>
                    </div>
                    <div className="pitfall-box p-2 text-[11px]">
                      <strong>避坑：</strong>
                      {currentCard.pitfall}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Flashcard Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex items-center gap-1 rounded-xl border border-[#CFE7FB] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-sky-50"
              >
                <ChevronLeft className="h-4 w-4" />
                上一张
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleStar(currentCard.id)}
                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold ${
                    progress.starredTermIds.includes(currentCard.id)
                      ? 'border-amber-300 bg-amber-50 text-amber-800'
                      : 'border-[#CFE7FB] bg-white text-slate-600 hover:bg-sky-50'
                  }`}
                >
                  <Star
                    className={`h-3.5 w-3.5 ${
                      progress.starredTermIds.includes(currentCard.id)
                        ? 'fill-amber-400 text-amber-500'
                        : ''
                    }`}
                  />
                  {progress.starredTermIds.includes(currentCard.id) ? '已收藏' : '收藏'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleMaster(currentCard.id);
                    if (deckMode === 'unmastered') setFlipped(false);
                  }}
                  className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                    progress.masteredTermIds.includes(currentCard.id)
                      ? 'bg-emerald-600 text-white'
                      : 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {progress.masteredTermIds.includes(currentCard.id) ? '已掌握' : '标记已掌握'}
                </button>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1 rounded-xl bg-[#0284C7] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0369A1]"
              >
                下一张
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#CFE7FB] p-8 text-center text-xs text-slate-500">
            当前分组暂无词卡，太棒了！可以切换到「全部词卡」或去术语库收藏新词。
          </div>
        )}
      </section>

      {/* Section 2: My Authentic Trade Expressions Book */}
      <section className="sky-card p-4 sm:p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            我的外贸地道表达本（{progress.savedExpressions.length}）
          </h2>
          <p className="text-xs text-slate-500">
            汇总你在 AI 对练室收藏的「老手级改写句」，也支持手动记录工作金句
          </p>
        </div>

        <form onSubmit={handleAddExp} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <input
            type="text"
            value={newEn}
            onChange={(e) => setNewEn(e.target.value)}
            placeholder="输入一句地道外贸英文金句..."
            className="sm:col-span-6 rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] px-3 py-2 text-xs sm:text-sm outline-none focus:border-[#0284C7] focus:bg-white"
          />
          <input
            type="text"
            value={newZh}
            onChange={(e) => setNewZh(e.target.value)}
            placeholder="中文释义（选填）"
            className="sm:col-span-4 rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] px-3 py-2 text-xs sm:text-sm outline-none focus:border-[#0284C7] focus:bg-white"
          />
          <button
            type="submit"
            disabled={!newEn.trim()}
            className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-xl bg-[#0284C7] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0369A1] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            添加
          </button>
        </form>

        <div className="space-y-2.5">
          {progress.savedExpressions.map((exp) => (
            <div key={exp.id} className="rewrite-box p-3.5 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs sm:text-sm font-semibold leading-relaxed text-emerald-950">
                  {exp.en}
                </p>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => speakText(exp.en, 0.94)}
                    className="rounded-lg bg-white/80 p-1.5 text-emerald-800 hover:bg-white"
                    title="朗读"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(exp.en).catch(() => {});
                      setCopiedId(exp.id);
                      window.setTimeout(() => setCopiedId(''), 1500);
                    }}
                    className="rounded-lg bg-white/80 p-1.5 text-emerald-800 hover:bg-white"
                    title="复制"
                  >
                    {copiedId === exp.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteExpression(exp.id)}
                    className="rounded-lg bg-white/80 p-1.5 text-rose-600 hover:bg-rose-50"
                    title="删除"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-800">
                <span>{exp.zh}</span>
                <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-medium">
                  {exp.source}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: JSON Backup & Restore (Strictly No API Key) */}
      <section className="sky-card p-4 sm:p-5 space-y-3.5">
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-[#0284C7]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">学习进度 JSON 备份与跨设备恢复</h2>
            <p className="text-xs text-slate-500">
              备份涵盖 30 天打卡、收藏/掌握词卡、AI 生成词卡、地道表达本、询盘历史与清单勾选。
              <strong className="text-[#0284C7]">导出文件绝不包含任何 API Key</strong>，可放心存网盘或微信传输到手机。
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#0369A1]"
          >
            <Download className="h-4 w-4" />
            导出学习进度 JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE7FB] bg-white px-4 py-2.5 text-xs font-semibold text-[#0284C7] hover:bg-sky-50"
          >
            <Upload className="h-4 w-4" />
            导入 JSON 恢复进度
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        {backupMsg && (
          <div
            className={`rounded-xl border p-3 text-xs font-medium ${
              backupMsg.ok
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                : 'border-rose-300 bg-rose-50 text-rose-800'
            }`}
          >
            {backupMsg.text}
          </div>
        )}
      </section>
    </div>
  );
};
