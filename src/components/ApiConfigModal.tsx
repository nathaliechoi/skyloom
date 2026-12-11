import React, { useState, useEffect } from 'react';
import { X, KeyRound, CheckCircle2, AlertCircle, Loader2, Eye, EyeOff, ShieldCheck, Trash2 } from 'lucide-react';
import { ApiConfig, ProviderId } from '../types';
import { PROVIDER_PRESETS } from '../services/storage';
import { testApiConnection } from '../services/llm';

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

  useEffect(() => {
    if (open) {
      setDraft(config);
      setTestResult(null);
    }
  }, [open, config]);

  if (!open) return null;

  const currentPreset = PROVIDER_PRESETS.find((p) => p.id === draft.provider) ?? PROVIDER_PRESETS[0];

  const handleSelectProvider = (providerId: ProviderId) => {
    const preset = PROVIDER_PRESETS.find((p) => p.id === providerId);
    if (!preset) return;
    setTestResult(null);
    setDraft((prev) => ({
      ...prev,
      provider: providerId,
      baseUrl: providerId === 'custom' ? prev.baseUrl : preset.baseUrl,
      model: providerId === 'custom' ? prev.model : preset.defaultModel,
    }));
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
              placeholder="https://api.openai.com/v1"
              className="w-full rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[#0284C7] focus:bg-white"
            />
          </div>

          {/* Model */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">模型名称（Model）</label>
            <input
              type="text"
              value={draft.model}
              onChange={(e) => setDraft({ ...draft, model: e.target.value })}
              placeholder="如 gpt-4o-mini / deepseek-chat / gemini-2.0-flash"
              className="w-full rounded-xl border border-[#CFE7FB] bg-[#F8FBFF] px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-[#0284C7] focus:bg-white"
            />
            {currentPreset.models.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {currentPreset.models.map((m) => (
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
              className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
                testResult.ok
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-rose-300 bg-rose-50 text-rose-800'
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              )}
              <span className="break-all">{testResult.msg}</span>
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
