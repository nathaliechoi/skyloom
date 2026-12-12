import { ApiConfig, LearningProgress, ProviderId } from '../types';

export const API_CONFIG_STORAGE_KEY = 'skyloom_api_config_v1';
export const PROGRESS_STORAGE_KEY = 'skyloom_apparel_trade_progress_v1';

export interface ProviderPreset {
  id: ProviderId;
  name: string;
  baseUrl: string;
  defaultModel: string;
  models: string[];
  keyPlaceholder: string;
  docHint: string;
}

export const PROVIDER_PRESETS: ProviderPreset[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini'],
    keyPlaceholder: 'sk-...',
    docHint: '支持 OpenAI 官方接口与 Whisper 语音转写',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
    models: ['deepseek-chat', 'deepseek-reasoner'],
    keyPlaceholder: 'sk-...',
    docHint: '性价比极高，外贸英文改写与询盘解析表现稳定',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    defaultModel: 'gemini-2.0-flash',
    models: ['gemini-2.0-flash', 'gemini-2.5-flash', 'gemini-1.5-pro'],
    keyPlaceholder: 'AIza...',
    docHint: '通过 Google OpenAI 兼容端点直连，支持原生音频解析',
  },
  {
    id: 'agnes',
    name: 'Agnes AI (APIHub)',
    baseUrl: 'https://apihub.agnes-ai.com/v1',
    defaultModel: 'agnes-2.5-flash',
    models: ['agnes-2.5-pro', 'agnes-2.5-flash', 'agnes-3.0-pro', 'agnes-3.0-flash', 'agnes-2.0-flash'],
    keyPlaceholder: 'sk-...',
    docHint: 'Agnes AI APIHub 兼容 OpenAI 协议；不同 Key 分组可用模型不同，填好 Key 后点击「拉取模型」获取精确模型 ID',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'openai/gpt-4o-mini',
    models: ['openai/gpt-4o-mini', 'google/gemini-2.0-flash-001', 'anthropic/claude-3.5-sonnet'],
    keyPlaceholder: 'sk-or-v1-...',
    docHint: '聚合多家大模型，一个 Key 切换主流模型',
  },
  {
    id: 'siliconflow',
    name: '硅基流动 (SiliconFlow)',
    baseUrl: 'https://api.siliconflow.cn/v1',
    defaultModel: 'Qwen/Qwen2.5-72B-Instruct',
    models: ['Qwen/Qwen2.5-72B-Instruct', 'deepseek-ai/DeepSeek-V3', 'Qwen/Qwen2.5-32B-Instruct'],
    keyPlaceholder: 'sk-...',
    docHint: '国内直连速度快，支持 Qwen 与 DeepSeek 满血版',
  },
  {
    id: 'qwen',
    name: '通义千问 (DashScope)',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    defaultModel: 'qwen-plus',
    models: ['qwen-plus', 'qwen-turbo', 'qwen-max'],
    keyPlaceholder: 'sk-...',
    docHint: '阿里云百炼 OpenAI 兼容模式，国内网络无障碍',
  },
  {
    id: 'custom',
    name: '自定义 OpenAI 兼容',
    baseUrl: '',
    defaultModel: '',
    models: [],
    keyPlaceholder: '输入你的 API Key',
    docHint: '兼容任意支持 /chat/completions 的中转站或私有部署',
  },
];

export const DEFAULT_API_CONFIG: ApiConfig = {
  provider: 'deepseek',
  baseUrl: 'https://api.deepseek.com/v1',
  apiKey: '',
  model: 'deepseek-chat',
};

export function createInitialProgress(): LearningProgress {
  return {
    version: 1,
    completedDays: [],
    starredTermIds: ['term-gsm', 'term-aql', 'term-fob'],
    masteredTermIds: [],
    customTerms: [],
    customScenarios: [],
    savedExpressions: [
      {
        id: 'exp-init-1',
        en: 'Could you please confirm whether the target price is based on FOB Shanghai or EXW?',
        zh: '请问您这个目标价是基于 FOB 上海还是出厂价 EXW 核算的？',
        source: '系统精选 · 核价必背',
        createdAt: Date.now() - 86400000,
      },
      {
        id: 'exp-init-2',
        en: 'We will hold bulk cutting until the PP sample and lab dip comments are officially approved.',
        zh: '在产前样和色样评语正式批复前，我们会暂缓大货裁剪。',
        source: '系统精选 · 大货避坑',
        createdAt: Date.now() - 43200000,
      },
    ],
    inquiryHistory: [],
    checkedChecklistIds: [],
    dictHistory: [],
    streakDays: 1,
    lastActiveDate: new Date().toISOString().slice(0, 10),
    totalRoleplayTurns: 0,
  };
}

export function loadApiConfig(): ApiConfig {
  try {
    const raw = localStorage.getItem(API_CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_API_CONFIG };
    const parsed = JSON.parse(raw) as Partial<ApiConfig>;
    return {
      provider: parsed.provider ?? DEFAULT_API_CONFIG.provider,
      baseUrl: parsed.baseUrl ?? DEFAULT_API_CONFIG.baseUrl,
      apiKey: parsed.apiKey ?? '',
      model: parsed.model ?? DEFAULT_API_CONFIG.model,
      whisperModel: parsed.whisperModel,
      authHeaderType: parsed.authHeaderType === 'x-api-key' ? 'x-api-key' : 'bearer',
      customHeadersJson: typeof parsed.customHeadersJson === 'string' ? parsed.customHeadersJson : '',
      disableSystemRole: Boolean(parsed.disableSystemRole),
    };
  } catch {
    return { ...DEFAULT_API_CONFIG };
  }
}

export function saveApiConfig(config: ApiConfig): void {
  localStorage.setItem(API_CONFIG_STORAGE_KEY, JSON.stringify(config));
}

export function clearApiConfig(): void {
  localStorage.removeItem(API_CONFIG_STORAGE_KEY);
}

export function loadProgress(): LearningProgress {
  const base = createInitialProgress();
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    return {
      ...base,
      ...parsed,
      completedDays: Array.isArray(parsed.completedDays) ? parsed.completedDays : base.completedDays,
      starredTermIds: Array.isArray(parsed.starredTermIds) ? parsed.starredTermIds : base.starredTermIds,
      masteredTermIds: Array.isArray(parsed.masteredTermIds) ? parsed.masteredTermIds : base.masteredTermIds,
      customTerms: Array.isArray(parsed.customTerms) ? parsed.customTerms : [],
      customScenarios: Array.isArray(parsed.customScenarios) ? parsed.customScenarios : [],
      savedExpressions: Array.isArray(parsed.savedExpressions) ? parsed.savedExpressions : base.savedExpressions,
      inquiryHistory: Array.isArray(parsed.inquiryHistory) ? parsed.inquiryHistory : [],
      checkedChecklistIds: Array.isArray(parsed.checkedChecklistIds) ? parsed.checkedChecklistIds : [],
      dictHistory: Array.isArray(parsed.dictHistory) ? parsed.dictHistory : [],
    };
  } catch {
    return base;
  }
}

export function saveProgress(progress: LearningProgress): void {
  const today = new Date().toISOString().slice(0, 10);
  let next = progress;
  if (progress.lastActiveDate !== today) {
    const prev = new Date(progress.lastActiveDate);
    const curr = new Date(today);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86400000);
    const streakDays = diffDays === 1 ? progress.streakDays + 1 : diffDays > 1 ? 1 : progress.streakDays;
    next = { ...progress, lastActiveDate: today, streakDays };
  }
  localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
}

/**
 * Strictly exports ONLY learning progress. Never includes API Key or API config.
 */
export function buildSafeExportPayload(progress: LearningProgress): string {
  const safeData = {
    app: 'SkyLoom',
    exportedAt: new Date().toISOString(),
    note: '此备份仅包含学习进度与个人收藏，绝不包含任何 API Key。',
    progress: {
      version: progress.version,
      completedDays: progress.completedDays,
      starredTermIds: progress.starredTermIds,
      masteredTermIds: progress.masteredTermIds,
      customTerms: progress.customTerms,
      customScenarios: progress.customScenarios,
      savedExpressions: progress.savedExpressions,
      inquiryHistory: progress.inquiryHistory,
      checkedChecklistIds: progress.checkedChecklistIds,
      dictHistory: progress.dictHistory,
      streakDays: progress.streakDays,
      lastActiveDate: progress.lastActiveDate,
      totalRoleplayTurns: progress.totalRoleplayTurns,
    },
  };
  return JSON.stringify(safeData, null, 2);
}

export function parseSafeImportPayload(jsonText: string): LearningProgress {
  const parsed = JSON.parse(jsonText) as Record<string, unknown>;
  const rawProgress = (parsed.progress ?? parsed) as Partial<LearningProgress>;
  if (!rawProgress || typeof rawProgress !== 'object') {
    throw new Error('备份文件格式无效');
  }
  const base = createInitialProgress();
  return {
    ...base,
    version: typeof rawProgress.version === 'number' ? rawProgress.version : 1,
    completedDays: Array.isArray(rawProgress.completedDays) ? rawProgress.completedDays : [],
    starredTermIds: Array.isArray(rawProgress.starredTermIds) ? rawProgress.starredTermIds : [],
    masteredTermIds: Array.isArray(rawProgress.masteredTermIds) ? rawProgress.masteredTermIds : [],
    customTerms: Array.isArray(rawProgress.customTerms) ? rawProgress.customTerms : [],
    customScenarios: Array.isArray(rawProgress.customScenarios) ? rawProgress.customScenarios : [],
    savedExpressions: Array.isArray(rawProgress.savedExpressions) ? rawProgress.savedExpressions : [],
    inquiryHistory: Array.isArray(rawProgress.inquiryHistory) ? rawProgress.inquiryHistory : [],
    checkedChecklistIds: Array.isArray(rawProgress.checkedChecklistIds) ? rawProgress.checkedChecklistIds : [],
    dictHistory: Array.isArray(rawProgress.dictHistory) ? rawProgress.dictHistory : [],
    streakDays: typeof rawProgress.streakDays === 'number' ? rawProgress.streakDays : 1,
    lastActiveDate: typeof rawProgress.lastActiveDate === 'string' ? rawProgress.lastActiveDate : base.lastActiveDate,
    totalRoleplayTurns: typeof rawProgress.totalRoleplayTurns === 'number' ? rawProgress.totalRoleplayTurns : 0,
  };
}
