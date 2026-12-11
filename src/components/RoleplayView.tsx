import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  Volume2,
  Mic,
  Square,
  RefreshCw,
  Sparkles,
  BookmarkPlus,
  Check,
  AlertTriangle,
  Plus,
  Edit3,
  Eye,
  X,
  Loader2,
  RotateCcw,
  Radio,
  Waves,
} from 'lucide-react';
import {
  ApiConfig,
  ChatMessage,
  ReplySuggestion,
  RoleplayScenario,
  SavedExpression,
} from '../types';
import { NEGOTIATION_STAGES, ROLEPLAY_SCENARIOS } from '../data/roleplay';
import {
  generateCustomScenarioWithAI,
  refreshSuggestionsWithAI,
  runRoleplayTurnWithAI,
  transcribeWavAudio,
} from '../services/llm';
import {
  BrowserSpeechSession,
  isBrowserSpeechRecognitionSupported,
  RecordedWavResult,
  speakText,
  startBrowserSpeechRecognition,
  Wav16kRecorder,
} from '../services/audio';

interface RoleplayViewProps {
  apiConfig: ApiConfig;
  onOpenApiModal: () => void;
  selectedScenarioId: string;
  onSelectScenario: (id: string) => void;
  customScenarios: RoleplayScenario[];
  onAddCustomScenario: (scenario: RoleplayScenario) => void;
  onSaveExpression: (exp: SavedExpression) => void;
  onIncrementTurns: () => void;
}

export const RoleplayView: React.FC<RoleplayViewProps> = ({
  apiConfig,
  onOpenApiModal,
  selectedScenarioId,
  onSelectScenario,
  customScenarios,
  onAddCustomScenario,
  onSaveExpression,
  onIncrementTurns,
}) => {
  const allScenarios = [...customScenarios, ...ROLEPLAY_SCENARIOS];
  const scenario = allScenarios.find((s) => s.id === selectedScenarioId) ?? allScenarios[0];

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [stageIndex, setStageIndex] = useState(0);
  const [suggestions, setSuggestions] = useState<ReplySuggestion[]>(scenario.defaultSuggestions);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [refreshingSug, setRefreshingSug] = useState(false);
  const [error, setError] = useState('');
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  // Teleprompter ("照着读提词卡")
  const [teleprompter, setTeleprompter] = useState<ReplySuggestion | null>(null);

  // Custom Scenario Generator modal
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customBrief, setCustomBrief] = useState('');
  const [creatingScenario, setCreatingScenario] = useState(false);

  // Dual Voice Recording: 16kHz WAV Recorder + Browser Free SpeechRecognition
  const wavRecorderRef = useRef<Wav16kRecorder | null>(null);
  const [wavRecording, setWavRecording] = useState(false);
  const [wavSeconds, setWavSeconds] = useState(0);
  const [wavTranscribing, setWavTranscribing] = useState(false);
  const [lastWav, setLastWav] = useState<RecordedWavResult | null>(null);

  const speechSessionRef = useRef<BrowserSpeechSession | null>(null);
  const [speechListening, setSpeechListening] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Initialize chat when scenario changes
  useEffect(() => {
    setMessages([
      {
        id: `open-${scenario.id}`,
        role: 'buyer',
        en: scenario.openingBuyerEn,
        zh: scenario.openingBuyerZh,
        stageIndex: 0,
        suggestions: scenario.defaultSuggestions,
        timestamp: Date.now(),
      },
    ]);
    setStageIndex(0);
    setSuggestions(scenario.defaultSuggestions);
    setError('');
    setTeleprompter(null);
    setLastWav(null);
  }, [scenario.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending]);

  // WAV timer
  useEffect(() => {
    if (!wavRecording) return;
    const timer = window.setInterval(() => setWavSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [wavRecording]);

  const handleResetChat = () => {
    setMessages([
      {
        id: `open-${scenario.id}-${Date.now()}`,
        role: 'buyer',
        en: scenario.openingBuyerEn,
        zh: scenario.openingBuyerZh,
        stageIndex: 0,
        suggestions: scenario.defaultSuggestions,
        timestamp: Date.now(),
      },
    ]);
    setStageIndex(0);
    setSuggestions(scenario.defaultSuggestions);
    setError('');
    setTeleprompter(null);
  };

  const handleSend = async (textOverride?: string) => {
    const text = (textOverride ?? inputText).trim();
    if (!text || sending) return;

    if (!apiConfig.apiKey) {
      setError('请先点击右上角「配置 API」填写你的 API Key，即可启动真实 AI 买家多轮对练与外贸教练实时纠错。');
      return;
    }

    setError('');
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      en: text,
      timestamp: Date.now(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputText('');
    setTeleprompter(null);
    setSending(true);

    try {
      const turn = await runRoleplayTurnWithAI(apiConfig, scenario, nextHistory, text, stageIndex);
      // Attach coach feedback to user message + append buyer reply
      const updatedUser: ChatMessage = { ...userMsg, coach: turn.coach };
      const buyerMsg: ChatMessage = {
        id: `buyer-${Date.now()}`,
        role: 'buyer',
        en: turn.buyerReplyEn,
        zh: turn.buyerReplyZh,
        stageIndex: turn.stageIndex,
        suggestions: turn.suggestions,
        timestamp: Date.now(),
      };
      setMessages([...messages, updatedUser, buyerMsg]);
      setStageIndex(turn.stageIndex);
      setSuggestions(turn.suggestions);
      onIncrementTurns();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI 对话请求失败，请检查网络与 API 配置。');
      setInputText(text);
      setMessages(messages);
    } finally {
      setSending(false);
    }
  };

  const handleRefreshSuggestions = async () => {
    if (!apiConfig.apiKey) {
      setError('配置 API Key 后即可一键「换一批」3 条全新角度的英文回复方案。');
      return;
    }
    const lastBuyer = [...messages].reverse().find((m) => m.role === 'buyer');
    if (!lastBuyer) return;
    setRefreshingSug(true);
    setError('');
    try {
      const fresh = await refreshSuggestionsWithAI(apiConfig, scenario, lastBuyer.en);
      setSuggestions(fresh);
    } catch (err) {
      setError(err instanceof Error ? err.message : '刷新回复方案失败');
    } finally {
      setRefreshingSug(false);
    }
  };

  const handleCreateCustomScenario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customBrief.trim()) return;
    if (!apiConfig.apiKey) {
      setError('请先配置 API Key，再使用自定义场景生成器。');
      return;
    }
    setCreatingScenario(true);
    setError('');
    try {
      const sc = await generateCustomScenarioWithAI(apiConfig, customBrief.trim());
      onAddCustomScenario(sc);
      onSelectScenario(sc.id);
      setCustomBrief('');
      setShowCustomModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成自定义场景失败');
    } finally {
      setCreatingScenario(false);
    }
  };

  // Start/Stop 16kHz 16-bit Mono WAV Recorder
  const handleToggleWavRecord = async () => {
    setError('');
    if (wavRecording) {
      setWavRecording(false);
      try {
        const res = await wavRecorderRef.current?.stop();
        if (!res) return;
        setLastWav(res);
        if (!apiConfig.apiKey) {
          setError('已录制无损 16kHz WAV 音频（可下方回放）。配置 OpenAI / Gemini / 硅基流动 API Key 可自动转写，或直接使用右侧「免费语音识别」。');
          return;
        }
        setWavTranscribing(true);
        try {
          const transcript = await transcribeWavAudio(apiConfig, res.blob, res.base64);
          setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        } catch (err) {
          setError(err instanceof Error ? err.message : 'WAV 转写失败，可改用浏览器免费语音识别。');
        } finally {
          setWavTranscribing(false);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : '停止录音失败');
      }
      return;
    }

    try {
      if (speechListening) {
        speechSessionRef.current?.stop();
        setSpeechListening(false);
      }
      const recorder = new Wav16kRecorder();
      await recorder.start();
      wavRecorderRef.current = recorder;
      setWavSeconds(0);
      setLastWav(null);
      setWavRecording(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : '无法启动麦克风，请确保在 HTTPS 页面并允许麦克风权限。');
    }
  };

  // Start/Stop Browser Free Web Speech API Recognition
  const handleToggleBrowserSpeech = () => {
    setError('');
    if (speechListening) {
      speechSessionRef.current?.stop();
      setSpeechListening(false);
      return;
    }
    if (wavRecording) {
      wavRecorderRef.current?.cancel();
      setWavRecording(false);
    }
    setSpeechListening(true);
    speechSessionRef.current = startBrowserSpeechRecognition(
      (interim) => setInputText(interim),
      (finalText) => setInputText(finalText),
      (msg) => setError(msg),
      () => setSpeechListening(false),
      'en-US'
    );
  };

  const handleSaveRewrite = (msgId: string, en: string, zh: string) => {
    onSaveExpression({
      id: `exp-${Date.now()}`,
      en,
      zh,
      source: `AI 对练 · ${scenario.title}`,
      createdAt: Date.now(),
    });
    setSavedIds((prev) => ({ ...prev, [msgId]: true }));
  };

  return (
    <div className="space-y-4">
      {/* Scenario Selector Bar */}
      <section className="sky-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900">AI 买家多轮实战对练室</h1>
            <p className="text-xs text-slate-500">
              11 大高频外贸场景 + 自定义场景 · 实时 AI 教练纠错改写 · 16kHz 无损 WAV / 免费语音识别
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCustomModal(true)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#CFE7FB] bg-sky-50 px-3 py-1.5 text-xs font-semibold text-[#0284C7] hover:bg-sky-100"
            >
              <Plus className="h-3.5 w-3.5" />
              自定义场景
            </button>
            <button
              type="button"
              onClick={handleResetChat}
              className="inline-flex items-center gap-1 rounded-xl border border-[#CFE7FB] bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-sky-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              重开本场
            </button>
          </div>
        </div>

        {/* Horizontal Scenario Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {allScenarios.map((sc) => {
            const active = sc.id === scenario.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelectScenario(sc.id)}
                className={`shrink-0 rounded-xl border px-3 py-2 text-left transition ${
                  active
                    ? 'border-[#0284C7] bg-[#0284C7] text-white shadow-xs'
                    : 'border-[#CFE7FB] bg-[#F8FBFF] text-slate-700 hover:bg-sky-50'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold">{sc.title}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      active
                        ? 'bg-white/20 text-white'
                        : sc.difficulty === '高压'
                        ? 'bg-rose-100 text-rose-700'
                        : sc.difficulty === '进阶'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {sc.difficulty}
                  </span>
                </div>
                <div className={`mt-0.5 text-[10px] ${active ? 'text-sky-100' : 'text-slate-500'}`}>
                  {sc.buyerRole}
                </div>
              </button>
            );
          })}
        </div>

        {/* 6-Stage Negotiation Progress Bar */}
        <div className="rounded-xl border border-[#E2F1FC] bg-[#F8FBFF] p-3">
          <div className="mb-2 flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-700">
              当前目标：<span className="text-[#0284C7]">{scenario.goal}</span>
            </span>
            <span className="font-semibold text-[#0284C7]">
              阶段 {stageIndex + 1}/6 · {NEGOTIATION_STAGES[stageIndex]?.label}
            </span>
          </div>
          <div className="grid grid-cols-6 gap-1">
            {NEGOTIATION_STAGES.map((st) => {
              const reached = st.id <= stageIndex;
              const current = st.id === stageIndex;
              return (
                <div key={st.id} className="space-y-1">
                  <div
                    className={`h-1.5 rounded-full transition-all ${
                      current ? 'bg-[#0284C7]' : reached ? 'bg-sky-400' : 'bg-sky-100'
                    }`}
                  />
                  <div
                    className={`truncate text-center text-[10px] ${
                      current ? 'font-bold text-[#0284C7]' : reached ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    {st.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Chat Stream */}
      <section className="sky-card flex flex-col overflow-hidden">
        <div className="max-h-[48vh] min-h-[260px] overflow-y-auto p-4 space-y-4 bg-[#FAFDFF]">
          {messages.map((msg) => (
            <div key={msg.id} className="space-y-2.5">
              {msg.role === 'buyer' ? (
                <div className="flex items-start gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0284C7] text-xs font-bold text-white">
                    买手
                  </div>
                  <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-[#CFE7FB] bg-white p-3.5 shadow-2xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#0284C7]">{scenario.buyerRole}</span>
                      <button
                        type="button"
                        onClick={() => speakText(msg.en, 0.95)}
                        className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-[#0284C7] hover:bg-sky-100"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        听买手
                      </button>
                    </div>
                    <p className="text-sm font-medium leading-relaxed text-slate-900">{msg.en}</p>
                    {msg.zh && <p className="text-xs leading-relaxed text-slate-500">{msg.zh}</p>}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0284C7] px-3.5 py-2.5 text-sm leading-relaxed text-white shadow-2xs">
                      {msg.en}
                    </div>
                  </div>

                  {/* AI Coach Feedback Card */}
                  {msg.coach && (
                    <div className="ml-auto max-w-[94%] rounded-2xl border border-[#CFE7FB] bg-white p-3.5 shadow-2xs space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800">
                          <Sparkles className="h-3.5 w-3.5 text-[#0284C7]" />
                          AI 外贸教练实时纠错
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            msg.coach.score >= 85
                              ? 'bg-emerald-100 text-emerald-700'
                              : msg.coach.score >= 70
                              ? 'bg-sky-100 text-[#0284C7]'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          专业度 {msg.coach.score} 分
                        </span>
                      </div>

                      <div className="text-xs leading-relaxed text-slate-700 space-y-1">
                        <p>
                          <strong>表达点评：</strong>
                          {msg.coach.grammarNotes}
                        </p>
                        <p>
                          <strong>谈判策略：</strong>
                          {msg.coach.tradeTip}
                        </p>
                      </div>

                      {/* Emerald Authentic Rewrite Box */}
                      <div className="rewrite-box p-3 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-emerald-800">✨ 翠绿地道改写句（老手级）</span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => speakText(msg.coach!.authenticRewrite, 0.94)}
                              className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 hover:bg-white"
                            >
                              <Volume2 className="h-3 w-3" />
                              听示范
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleSaveRewrite(msg.id, msg.coach!.authenticRewrite, msg.coach!.authenticRewriteZh)
                              }
                              disabled={Boolean(savedIds[msg.id])}
                              className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-emerald-800 disabled:opacity-70"
                            >
                              {savedIds[msg.id] ? <Check className="h-3 w-3" /> : <BookmarkPlus className="h-3 w-3" />}
                              {savedIds[msg.id] ? '已存表达本' : '存入表达本'}
                            </button>
                          </div>
                        </div>
                        <p className="text-xs sm:text-sm font-semibold text-emerald-950 leading-relaxed">
                          {msg.coach.authenticRewrite}
                        </p>
                        {msg.coach.authenticRewriteZh && (
                          <p className="text-xs text-emerald-800">{msg.coach.authenticRewriteZh}</p>
                        )}
                      </div>

                      {/* Optional Amber Pitfall */}
                      {msg.coach.pitfallWarning && (
                        <div className="pitfall-box flex items-start gap-2 p-2.5 text-[11px]">
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                          <div>
                            <span className="font-semibold">大货风控提醒：</span>
                            {msg.coach.pitfallWarning}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {sending && (
            <div className="flex items-center gap-2 text-xs text-[#0284C7]">
              <Loader2 className="h-4 w-4 animate-spin" />
              AI 买手正在回复，同时外贸教练正在分析你的表达...
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Teleprompter Card ("照着读提词卡") */}
        {teleprompter && (
          <div className="border-t border-sky-200 bg-sky-50/90 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7]">
                <Eye className="h-4 w-4" />
                照着读提词卡 · {teleprompter.label}
              </span>
              <button
                type="button"
                onClick={() => setTeleprompter(null)}
                className="rounded-md p-1 text-slate-500 hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-base sm:text-lg font-bold leading-relaxed text-slate-900">
              {teleprompter.en}
            </p>
            <p className="text-xs text-slate-600">{teleprompter.zh}</p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => speakText(teleprompter.en, 0.8)}
                className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#CFE7FB] px-3 py-1.5 text-xs font-semibold text-[#0284C7] hover:bg-sky-100"
              >
                <Volume2 className="h-3.5 w-3.5" />
                慢速带读 (0.8x)
              </button>
              <button
                type="button"
                onClick={() => speakText(teleprompter.en, 1.0)}
                className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#CFE7FB] px-3 py-1.5 text-xs font-semibold text-[#0284C7] hover:bg-sky-100"
              >
                <Volume2 className="h-3.5 w-3.5" />
                常速示范
              </button>
              <button
                type="button"
                onClick={handleToggleBrowserSpeech}
                className="inline-flex items-center gap-1 rounded-lg bg-[#0284C7] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0369A1]"
              >
                <Mic className="h-3.5 w-3.5" />
                {speechListening ? '停止跟读识别' : '对着提词卡开口读'}
              </button>
            </div>
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
            <span>{error}</span>
            {!apiConfig.apiKey && (
              <button
                type="button"
                onClick={onOpenApiModal}
                className="rounded-lg bg-[#0284C7] px-3 py-1 text-[11px] font-semibold text-white"
              >
                配置 API Key
              </button>
            )}
          </div>
        )}

        {/* Audio playback preview if WAV recorded */}
        {lastWav && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2F1FC] bg-sky-50/50 px-4 py-2 text-xs">
            <span className="font-medium text-sky-900">
              16kHz 无损 Mono WAV 录音 ({lastWav.durationSec.toFixed(1)}s)
              {wavTranscribing ? ' · 正在 AI 转写...' : ''}
            </span>
            <audio controls src={lastWav.url} className="h-8 max-w-[220px]" />
          </div>
        )}

        {/* Input & Dual Voice Bar */}
        <div className="border-t border-[#CFE7FB] bg-white p-3 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleWavRecord}
              disabled={wavTranscribing}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                wavRecording
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'border border-[#CFE7FB] bg-[#F8FBFF] text-[#0284C7] hover:bg-sky-50'
              }`}
            >
              {wavRecording ? <Square className="h-3.5 w-3.5" /> : <Waves className="h-3.5 w-3.5" />}
              {wavRecording ? `停止 WAV 录音 (${wavSeconds}s)` : 'WAV 无损录音 (16kHz)'}
            </button>

            <button
              type="button"
              onClick={handleToggleBrowserSpeech}
              disabled={!isBrowserSpeechRecognitionSupported()}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                speechListening
                  ? 'bg-emerald-600 text-white animate-pulse'
                  : 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              {speechListening ? <Square className="h-3.5 w-3.5" /> : <Radio className="h-3.5 w-3.5" />}
              {speechListening ? '正在实时听写（点此结束）' : '免费语音识别（英文听写）'}
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="flex items-end gap-2"
          >
            <textarea
              rows={2}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder="输入你的英文回复（或点击上方麦克风开口说 / 点下方 3 条锦囊一键发送）..."
              className="flex-1 resize-none rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-[#0284C7] focus:bg-white"
            />
            <button
              type="submit"
              disabled={sending || !inputText.trim()}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0284C7] px-4 text-xs font-semibold text-white shadow-xs hover:bg-[#0369A1] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              发送
            </button>
          </form>
        </div>
      </section>

      {/* 3 Selectable Reply Suggestions */}
      <section className="sky-card p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">全程 3 条可选回复锦囊</h2>
            <p className="text-[11px] text-slate-500">支持直接发送、听示范、打开照着读提词卡、填入修改或换一批</p>
          </div>
          <button
            type="button"
            onClick={handleRefreshSuggestions}
            disabled={refreshingSug}
            className="inline-flex items-center gap-1 rounded-xl border border-[#CFE7FB] bg-sky-50 px-3 py-1.5 text-xs font-semibold text-[#0284C7] hover:bg-sky-100 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshingSug ? 'animate-spin' : ''}`} />
            换一批
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {suggestions.map((sug, idx) => (
            <div
              key={`${sug.label}-${idx}`}
              className="flex flex-col justify-between rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] p-3 space-y-2.5"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-[#0284C7]">{sug.label}</span>
                  <span className="rounded-full bg-white border border-[#CFE7FB] px-2 py-0.5 text-[10px] font-medium text-slate-600">
                    {sug.tone}
                  </span>
                </div>
                <p className="text-xs font-medium leading-relaxed text-slate-900">{sug.en}</p>
                <p className="text-[11px] leading-relaxed text-slate-500">{sug.zh}</p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#E2F1FC]">
                <button
                  type="button"
                  onClick={() => void handleSend(sug.en)}
                  disabled={sending}
                  className="rounded-lg bg-[#0284C7] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0369A1]"
                >
                  直接发送
                </button>
                <button
                  type="button"
                  onClick={() => speakText(sug.en, 0.94)}
                  className="inline-flex items-center gap-0.5 rounded-lg border border-[#CFE7FB] bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-sky-50"
                >
                  <Volume2 className="h-3 w-3 text-[#0284C7]" />
                  听示范
                </button>
                <button
                  type="button"
                  onClick={() => setTeleprompter(sug)}
                  className="inline-flex items-center gap-0.5 rounded-lg border border-[#CFE7FB] bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-sky-50"
                >
                  <Eye className="h-3 w-3 text-[#0284C7]" />
                  提词卡
                </button>
                <button
                  type="button"
                  onClick={() => setInputText(sug.en)}
                  className="inline-flex items-center gap-0.5 rounded-lg border border-[#CFE7FB] bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-sky-50"
                >
                  <Edit3 className="h-3 w-3 text-[#0284C7]" />
                  填入修改
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Custom Scenario Generator Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <div className="sky-card w-full max-w-md bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">自定义 AI 买手对练场景</h3>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-sky-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateCustomScenario} className="space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  描述你想演练的真实业务场景
                </label>
                <textarea
                  rows={4}
                  value={customBrief}
                  onChange={(e) => setCustomBrief(e.target.value)}
                  placeholder="例如：日本童装客户嫌全棉有机毛圈单价太贵，要求不降低 AQL 1.5 标准和检针要求的情况下降价 8%，并压缩交期到 30 天..."
                  className="w-full rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] p-3 text-sm outline-none focus:border-[#0284C7] focus:bg-white"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={creatingScenario || !customBrief.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0369A1] disabled:opacity-50"
                >
                  {creatingScenario ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  AI 生成场景
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
