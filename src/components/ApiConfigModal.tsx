import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  ShieldCheck,
  Trash2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Search,
} from 'lucide-react';
import { ApiConfig, AuthHeaderType, ProviderId } from '../types';
import { PROVIDER_PRESETS } from '../services/storage';
import { fetchAvailableModels, resolveOpenAIEndpoints, testApiConnection } from '../services/llm';

interface ApiConfigModalProps {
  open: boolean;
  config: ApiConfig;
  onClose: () => void;
  onSave: (config: ApiConfig) => void;
  onClear: () => void;
}

export const ApiConfigModal: React.FC<ApiConfigModalProps> = ({
  open,
  config,
  onClose,
  onSave,
  onClear,
}) => {
  const [draft, setDraft] = useState<ApiConfig>(config);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const [fetchingModels, setFetchingModels] = useState(false);
  const [fetchedModels, setFetchedModels] = useState<string[]>([]);
  const [modelFetchError, setModelFetchError] = useState<string | null>(null);
  const [modelSearch, setModelSearch] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft({
        ...config,
        authHeaderType: config.authHeaderType ?? 'bearer',
        customHeadersJson: config.customHeadersJson ?? '',
        disableSystemRole: Boolean(config.disableSystemRole),
      });
      setTestResult(null);
      setFetchedModels([]);
      setModelFetchError(null);
      setModelSearch('');
      setShowAdvanced(false);
    }
  }, [open, config]);

  const endpoints = useMemo(() => resolveOpenAIEndpoints(draft.baseUrl), [draft.baseUrl]);

  const filteredFetchedModels = useMemo(() => {
    const q = modelSearch.trim().toLowerCase();
    if (!q) return fetchedModels;
    return fetchedModels.filter((m) => m.toLowerCase().includes(q));
  }, [fetchedModels, modelSearch]);

  if (!open) return null;

  const currentPreset = PROVIDER_PRESETS.find((p) => p.id === draft.provider) ?? PROVIDER_PRESETS[0];
  const displayModels = fetchedModels.length > 0 ? filteredFetchedModels : currentPreset.models;
  const trimmedModel = draft.model.trim();
  const modelMismatchNotice =
    fetchedModels.length > 0 && trimmedModel && !fetchedModels.includes(trimmedModel);
  const showQuickFetchInError =
    Boolean(testResult && !testResult.ok && /404|模型|model/i.test(testResult.msg));

  const handleSelectProvider = (providerId: ProviderId) => {
    const preset = PROVIDER_PRESETS.find((p) => p.id === providerId);
    if (!preset) return;
    setTestResult(null);
    setFetchedModels([]);
    setModelFetchError(null);
    setModelSearch('');
    setDraft((prev) => ({
      ...prev,
      provider: providerId,
      baseUrl: providerId === 'custom' ? prev.baseUrl : preset.baseUrl,
      model: providerId === 'custom' ? prev.model : preset.defaultModel,
    }));
  };

  const handleFetchModels = async () => {
    setFetchingModels(true);
    setModelFetchError(null);
    try {
      const list = await fetchAvailableModels(draft);
      setFetchedModels(list);
      setModelSearch('');
      if (list.length > 0 && !list.includes(draft.model.trim())) {
        // Keep current input if user typed one, mismatch notice will prompt; if empty, auto-fill first
        if (!draft.model.trim()) {
          setDraft((prev) => ({ ...prev, model: list[0] }));
        }
      }
    } catch (err) {
      setModelFetchError(
        err instanceof Error ? err.message : '拉取模型失败，请检查 Base URL 与 API Key。'
      );
    } finally {
      setFetchingModels(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await testApiConnection(draft);
      setTestResult({
        ok: true,
        msg: `连接成功！延迟 ${res.latencyMs}ms，模型响应正常（${res.reply}）。`,
      });
    } catch (err) {
      setTestResult({
        ok: false,
        msg: err instanceof Error ? err.message : '连接测试失败，请检查 Base URL、模型名与 API Key。',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = () => {
    onSave({
      ...draft,
      baseUrl: draft.baseUrl.trim(),
      apiKey: draft.apiKey.trim(),
      model: draft.model.trim(),
      whisperModel: draft.whisperModel?.trim() || undefined,
      authHeaderType: draft.authHeaderType ?? 'bearer',
      customHeadersJson: draft.customHeadersJson?.trim() || undefined,
      disableSystemRole: Boolean(draft.disableSystemRole),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-4 backdrop-blur-[2px]">
      <div className="sky-card w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white p-5 sm:p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#CFE7FB] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-[#0284C7]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">配置 API（BYOK 自带密钥）</h2>
              <p className="text-xs text-slate-500">零内置密钥 · 零后端中转 · 请求由浏览器直连服务商</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-sky-50 hover:text-slate-700"
            aria-label="关闭"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* Provider Pills */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-600">选择 AI 模型服务商</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PROVIDER_PRESETS.map((preset) => {
                const active = draft.provider === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectProvider(preset.id)}
                    className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${
                      active
                        ? 'border-[#0284C7] bg-sky-50 text-[#0284C7] shadow-xs'
                        : 'border-[#CFE7FB] bg-white text-slate-700 hover:bg-sky-50/50'
                    }`}
                  >
                    {preset.name}
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-xs text-slate-500">{currentPreset.docHint}</p>
          </div>

          {/* API Key */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">API Key</label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={draft.apiKey}
                onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
                placeholder={currentPreset.keyPlaceholder}
                autoComplete="off"
                className="w-full rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] px-3.5 py-2.5 pr-10 text-sm text-slate-800 outline-none focus:border-[#0284C7] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                title={showKey ? '隐藏密钥' : '显示密钥'}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Base URL */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              API Base URL（OpenAI 兼容接口地址）
            </label>
            <input
              type="text"
              value={draft.baseUrl}
              onChange={(e) => setDraft({ ...draft, baseUrl: e.target.value })}
              placeholder="https://apihub.agnes-ai.com/v1"
              className="w-full rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[#0284C7] focus:bg-white"
            />
            {endpoints.chatUrl ? (
              <div className="mt-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600 break-all">
                <span className="font-semibold text-slate-700">实际请求预览：</span>
                <code className="text-[#0284C7]">{endpoints.chatUrl}</code>
                <div className="mt-0.5 text-[10px] text-slate-400">
                  支持只填域名或粘贴完整地址；末尾加 # 可禁用自动补全 /v1
                </div>
              </div>
            ) : (
              <p className="mt-1 text-[11px] text-slate-400">
                支持只填域名或粘贴完整地址；末尾加 # 可禁用自动补全 /v1
              </p>
            )}
          </div>

          {/* Model + Dynamic Fetch */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-600">模型名称（Model）</label>
              <button
                type="button"
                onClick={handleFetchModels}
                disabled={fetchingModels}
                className="inline-flex items-center gap-1 rounded-lg border border-[#CFE7FB] bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-[#0284C7] hover:bg-sky-100 disabled:opacity-60"
              >
                {fetchingModels ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <RefreshCw className="h-3 w-3" />
                )}
                {fetchingModels ? '拉取中...' : '拉取模型'}
              </button>
            </div>
            <input
              type="text"
              value={draft.model}
              onChange={(e) => setDraft({ ...draft, model: e.target.value })}
              placeholder="如 agnes-2.5-flash / gpt-4o-mini / deepseek-chat"
              className="w-full rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[#0284C7] focus:bg-white"
            />

            {modelFetchError && (
              <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800 break-all">
                {modelFetchError}
              </div>
            )}

            {modelMismatchNotice && (
              <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
                当前填写的模型 <code className="rounded bg-white px-1">{trimmedModel}</code> 不在接口返回的可用列表中，请点击下方对应模型 ID 直接切换。
              </div>
            )}

            {(fetchedModels.length > 0 || currentPreset.models.length > 0) && (
              <div className="mt-2 space-y-2">
                {fetchedModels.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-emerald-700">
                      已拉取 {fetchedModels.length} 个可用模型（点击选中）：
                    </span>
                    {fetchedModels.length > 6 && (
                      <div className="relative flex-1 min-w-[140px] max-w-[220px]">
                        <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={modelSearch}
                          onChange={(e) => setModelSearch(e.target.value)}
                          placeholder="筛选模型..."
                          className="w-full rounded-lg border border-[#CFE7FB] bg-white py-1 pl-6 pr-2 text-[11px] text-slate-700 outline-none focus:border-[#0284C7]"
                        />
                      </div>
                    )}
                  </div>
                )}

                <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto pr-1">
                  {displayModels.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDraft({ ...draft, model: m })}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                        draft.model === m
                          ? 'bg-[#0284C7] text-white'
                          : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                  {fetchedModels.length > 0 && displayModels.length === 0 && (
                    <span className="text-[11px] text-slate-400">没有匹配 “{modelSearch}” 的模型</span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Collapsible Advanced Compatibility Options */}
          <div className="rounded-xl border border-[#CFE7FB] bg-[#F8FBFF]/60">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-sky-50/60"
            >
              <span>高级兼容选项（适配第三方中转站）</span>
              {showAdvanced ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>
            {showAdvanced && (
              <div className="space-y-3 border-t border-[#CFE7FB] px-3.5 py-3 text-xs">
                <div>
                  <label className="mb-1 block font-medium text-slate-600">鉴权请求头（Auth Header）</label>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'bearer', label: 'Authorization: Bearer（标准）' },
                        { id: 'x-api-key', label: 'x-api-key（部分中转/网关）' },
                      ] as Array<{ id: AuthHeaderType; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDraft({ ...draft, authHeaderType: opt.id })}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                          (draft.authHeaderType ?? 'bearer') === opt.id
                            ? 'border-[#0284C7] bg-sky-50 text-[#0284C7]'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.disableSystemRole)}
                    onChange={(e) => setDraft({ ...draft, disableSystemRole: e.target.checked })}
                    className="mt-0.5 rounded border-slate-300 text-[#0284C7]"
                  />
                  <span className="text-[11px] text-slate-600">
                    合并 System 提示词到 User 消息（部分推理模型或小众中转不支持 <code className="rounded bg-white px-1">role: system</code> 时勾选）
                  </span>
                </label>

                <div>
                  <label className="mb-1 block font-medium text-slate-600">语音转写模型（Whisper Model，可选）</label>
                  <input
                    type="text"
                    value={draft.whisperModel ?? ''}
                    onChange={(e) => setDraft({ ...draft, whisperModel: e.target.value })}
                    placeholder="默认 whisper-1（硅基流动为 FunAudioLLM/SenseVoiceSmall）"
                    className="w-full rounded-lg border border-[#CFE7FB] bg-white px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#0284C7]"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-medium text-slate-600">自定义请求头 JSON（可选）</label>
                  <textarea
                    rows={2}
                    value={draft.customHeadersJson ?? ''}
                    onChange={(e) => setDraft({ ...draft, customHeadersJson: e.target.value })}
                    placeholder='例如：{"X-Relay-Group": "vip"}'
                    className="w-full rounded-lg border border-[#CFE7FB] bg-white px-2.5 py-1.5 font-mono text-[11px] text-slate-800 outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Security Note */}
          <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs text-sky-900">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
            <div>
              你的 API Key 仅加密/隔离保存在本机 <code className="rounded bg-white px-1 py-0.5 text-[11px]">localStorage (skyloom_api_config_v1)</code>，绝不上传第三方服务器；在「复习与备份」导出学习进度 JSON 时<strong>绝不包含 API Key</strong>。
            </div>
          </div>

          {/* Test Result */}
          {testResult && (
            <div
              className={`rounded-xl border p-3 text-xs ${
                testResult.ok
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-rose-300 bg-rose-50 text-rose-800'
              }`}
            >
              <div className="flex items-start gap-2">
                {testResult.ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                )}
                <span className="break-all">{testResult.msg}</span>
              </div>
              {showQuickFetchInError && (
                <div className="mt-2 pl-6">
                  <button
                    type="button"
                    onClick={handleFetchModels}
                    disabled={fetchingModels}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100/60 disabled:opacity-60"
                  >
                    {fetchingModels ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
                    拉取当前 Key 可用模型
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTest}
                disabled={testing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE7FB] bg-white px-3.5 py-2 text-xs font-semibold text-[#0284C7] hover:bg-sky-50 disabled:opacity-60"
              >
                {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                测试连接
              </button>
              {config.apiKey && (
                <button
                  type="button"
                  onClick={() => {
                    onClear();
                    setDraft((d) => ({ ...d, apiKey: '' }));
                    setTestResult({ ok: true, msg: '已从本机清除 API Key。' });
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  清除密钥
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="rounded-xl bg-[#0284C7] px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0369A1]"
              >
                保存配置
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
