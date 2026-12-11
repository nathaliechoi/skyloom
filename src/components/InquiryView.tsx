import React, { useState } from 'react';
import {
  Sparkles,
  FileSearch,
  ClipboardCheck,
  AlertTriangle,
  Copy,
  Check,
  Volume2,
  Loader2,
  History,
  CheckSquare,
  Square,
  RotateCcw,
} from 'lucide-react';
import { ApiConfig, InquiryAnalysisResult } from '../types';
import { CATEGORY_CHECKLISTS, DEMO_INQUIRIES } from '../data/inquiry';
import { decodeInquiryWithAI } from '../services/llm';
import { speakText } from '../services/audio';

interface InquiryViewProps {
  apiConfig: ApiConfig;
  onOpenApiModal: () => void;
  history: InquiryAnalysisResult[];
  onAddHistory: (result: InquiryAnalysisResult) => void;
  checkedChecklistIds: string[];
  onToggleChecklistItem: (id: string) => void;
  onResetChecklistCategory: (ids: string[]) => void;
}

export const InquiryView: React.FC<InquiryViewProps> = ({
  apiConfig,
  onOpenApiModal,
  history,
  onAddHistory,
  checkedChecklistIds,
  onToggleChecklistItem,
  onResetChecklistCategory,
}) => {
  const [subTab, setSubTab] = useState<'decoder' | 'checklist'>('decoder');
  const [rawText, setRawText] = useState(DEMO_INQUIRIES[0].rawText);
  const [activeResult, setActiveResult] = useState<InquiryAnalysisResult | null>(
    history[0] ?? DEMO_INQUIRIES[0].fallbackAnalysis
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [showDraftZh, setShowDraftZh] = useState(true);
  const [activeChecklistId, setActiveChecklistId] = useState(CATEGORY_CHECKLISTS[0].id);

  const handleLoadDemo = (demoId: string) => {
    const sample = DEMO_INQUIRIES.find((d) => d.id === demoId);
    if (!sample) return;
    setRawText(sample.rawText);
    setActiveResult(sample.fallbackAnalysis);
    setError('');
  };

  const handleDecode = async () => {
    const text = rawText.trim();
    if (!text) return;
    setError('');

    if (!apiConfig.apiKey) {
      const matchedDemo = DEMO_INQUIRIES.find((d) => d.rawText.trim() === text);
      if (matchedDemo) {
        setActiveResult(matchedDemo.fallbackAnalysis);
        setError('当前展示内置演示解码结果；配置 API Key 后可实时 AI 深度解析任意真实客户询盘！');
        return;
      }
      setError('请先点击右上角「配置 API」填写你的 API Key，即可实时 AI 解码任意英文询盘。');
      return;
    }

    setLoading(true);
    try {
      const result = await decodeInquiryWithAI(apiConfig, text);
      setActiveResult(result);
      onAddHistory(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : '询盘解码失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyDraft = async () => {
    if (!activeResult?.replyDraftEn) return;
    await navigator.clipboard.writeText(activeResult.replyDraftEn).catch(() => {});
    setCopiedDraft(true);
    window.setTimeout(() => setCopiedDraft(false), 1800);
  };

  const currentChecklist =
    CATEGORY_CHECKLISTS.find((c) => c.id === activeChecklistId) ?? CATEGORY_CHECKLISTS[0];

  return (
    <div className="space-y-4">
      {/* Sub-navigation Tabs */}
      <div className="sky-card p-2 flex gap-2">
        <button
          type="button"
          onClick={() => setSubTab('decoder')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition ${
            subTab === 'decoder'
              ? 'bg-[#0284C7] text-white shadow-xs'
              : 'text-slate-600 hover:bg-sky-50'
          }`}
        >
          <FileSearch className="h-4 w-4" />
          询盘 AI 深度解码台
        </button>
        <button
          type="button"
          onClick={() => setSubTab('checklist')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition ${
            subTab === 'checklist'
              ? 'bg-[#0284C7] text-white shadow-xs'
              : 'text-slate-600 hover:bg-sky-50'
          }`}
        >
          <ClipboardCheck className="h-4 w-4" />
          6 大品类核对清单
        </button>
      </div>

      {subTab === 'decoder' ? (
        <div className="space-y-4">
          {/* Input Panel */}
          <section className="sky-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-base font-bold text-slate-900">粘贴客户英文询盘 / Tech Pack 片段</h1>
                <p className="text-xs text-slate-500">
                  AI 自动提炼双语规格表、高亮「需确认项」、预警大货风险并起草专业英文回复
                </p>
              </div>
            </div>

            {/* 3 Demo Samples */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-400">3 个演示样例：</span>
              {DEMO_INQUIRIES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleLoadDemo(sample.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#CFE7FB] bg-[#F8FBFF] px-3 py-1 text-xs font-medium text-sky-900 hover:border-[#0284C7] hover:bg-sky-50"
                >
                  <span>{sample.label}</span>
                  <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-[#0284C7]">
                    {sample.badge}
                  </span>
                </button>
              ))}
            </div>

            <textarea
              rows={6}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="在此粘贴买家发来的英文邮件、RFQ 或 WhatsApp 询盘..."
              className="w-full rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] p-3.5 text-xs sm:text-sm leading-relaxed text-slate-800 outline-none focus:border-[#0284C7] focus:bg-white"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400">
                支持识别面料、GSM、工艺、MOQ、FOB/DDP 及隐性认证风险
              </span>
              <button
                type="button"
                onClick={handleDecode}
                disabled={loading || !rawText.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#0369A1] disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {loading ? '正在深度解码...' : 'AI 深度解码询盘'}
              </button>
            </div>

            {error && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                <span>{error}</span>
                {!apiConfig.apiKey && (
                  <button
                    type="button"
                    onClick={onOpenApiModal}
                    className="rounded-lg bg-[#0284C7] px-3 py-1 text-[11px] font-semibold text-white"
                  >
                    配置 API
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Analysis Result */}
          {activeResult && (
            <section className="sky-card p-4 sm:p-5 space-y-5">
              <div className="border-b border-[#E2F1FC] pb-3">
                <h2 className="text-base sm:text-lg font-bold text-slate-900">{activeResult.title}</h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">{activeResult.summary}</p>
              </div>

              {/* Bilingual Spec Table */}
              <div>
                <h3 className="mb-2.5 text-sm font-bold text-slate-900">
                  1. 双语规格提炼表（橙色高亮为必须向买手二次确认项）
                </h3>
                <div className="overflow-x-auto rounded-xl border border-[#CFE7FB]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-sky-50 text-slate-600">
                      <tr>
                        <th className="px-3 py-2.5 font-semibold whitespace-nowrap">规格项</th>
                        <th className="px-3 py-2.5 font-semibold">英文原文 / 规格</th>
                        <th className="px-3 py-2.5 font-semibold">中文解读 & 确认点</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6F2FC] bg-white">
                      {activeResult.specs.map((row, idx) => (
                        <tr
                          key={idx}
                          className={row.needsConfirm ? 'bg-amber-50/55' : 'bg-white'}
                        >
                          <td className="px-3 py-2.5 font-semibold text-slate-800 whitespace-nowrap align-top">
                            <div>{row.item}</div>
                            {row.needsConfirm && (
                              <span className="mt-1 inline-block rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                                需确认
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-slate-800 align-top">{row.enDetail}</td>
                          <td className="px-3 py-2.5 text-slate-700 align-top space-y-1">
                            <div>{row.zhDetail}</div>
                            {row.note && (
                              <div className="text-[11px] font-medium text-amber-800">
                                ⚠ {row.note}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Amber Risk Alerts */}
              {activeResult.risks.length > 0 && (
                <div className="pitfall-box p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-amber-900">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    2. 大货与核价避坑预警
                  </div>
                  <ul className="space-y-1.5 text-xs leading-relaxed">
                    {activeResult.risks.map((r, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-0.5 font-bold text-amber-700">{idx + 1}.</span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Emerald Reply Draft */}
              <div className="rewrite-box p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-emerald-900">
                    3. 可直接发送的专业英文回复草稿
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakText(activeResult.replyDraftEn, 0.96)}
                      className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      朗读全文
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDraftZh((v) => !v)}
                      className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                      {showDraftZh ? '隐藏中文对照' : '显示中文对照'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      {copiedDraft ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedDraft ? '已复制' : '复制英文'}
                    </button>
                  </div>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed text-emerald-950">
                  {activeResult.replyDraftEn}
                </pre>
                {showDraftZh && activeResult.replyDraftZh && (
                  <pre className="whitespace-pre-wrap border-t border-emerald-200 pt-3 font-sans text-xs leading-relaxed text-emerald-800">
                    {activeResult.replyDraftZh}
                  </pre>
                )}
              </div>
            </section>
          )}

          {/* Decoding History */}
          {history.length > 0 && (
            <section className="sky-card p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <History className="h-4 w-4 text-[#0284C7]" />
                历史解码记录（{history.length}）
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {history.slice(0, 8).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setRawText(item.rawText);
                      setActiveResult(item);
                    }}
                    className="rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] p-3 text-left hover:border-[#0284C7] hover:bg-sky-50"
                  >
                    <div className="text-xs font-bold text-slate-900 truncate">{item.title}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500 truncate">{item.summary}</div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        /* Tab 2: 6 Major Category Checklists */
        <section className="sky-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">6 大品类接单与核价必核清单</h2>
              <p className="text-xs text-slate-500">每次报价或封样前逐条勾选，彻底杜绝漏算成本与大货翻车</p>
            </div>
            <button
              type="button"
              onClick={() =>
                onResetChecklistCategory(currentChecklist.items.map((i) => i.id))
              }
              className="inline-flex items-center gap-1 rounded-xl border border-[#CFE7FB] bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-sky-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              重置当前品类勾选
            </button>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2">
            {CATEGORY_CHECKLISTS.map((cat) => {
              const active = cat.id === currentChecklist.id;
              const checkedCount = cat.items.filter((i) => checkedChecklistIds.includes(i.id)).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveChecklistId(cat.id)}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#0284C7] text-white shadow-xs'
                      : 'border border-[#CFE7FB] bg-[#F8FBFF] text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  {cat.name}
                  <span className={`ml-1.5 text-[10px] ${active ? 'text-sky-100' : 'text-slate-400'}`}>
                    {checkedCount}/{cat.items.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Checklist Items */}
          <div className="space-y-2.5">
            {currentChecklist.items.map((item) => {
              const checked = checkedChecklistIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleChecklistItem(item.id)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                    checked
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-[#CFE7FB] bg-white hover:bg-sky-50/40'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  ) : (
                    <Square className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                  )}
                  <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-xs sm:text-sm font-semibold ${
                          checked ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {item.zh}
                      </span>
                      {item.critical && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          必核红线
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">{item.en}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
