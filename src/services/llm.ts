import {
  ApiConfig,
  ChatMessage,
  CoachFeedback,
  DictEntry,
  GlossaryCategoryId,
  InquiryAnalysisResult,
  ReplySuggestion,
  RoleplayScenario,
  TermCard,
} from '../types';

interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ResolvedOpenAIEndpoints {
  normalizedBaseUrl: string;
  chatUrl: string;
  modelsUrl: string;
  audioUrl: string;
}

/**
 * Normalize an OpenAI-compatible Base URL and derive standard endpoint URLs.
 * - Appends `#` at the end to opt out of auto `/v1` completion.
 * - Strips accidental `/chat/completions` suffix if user pasted the full endpoint.
 * - Auto-appends `/v1` when only the root domain is provided.
 */
export function resolveOpenAIEndpoints(rawBaseUrl: string): ResolvedOpenAIEndpoints {
  const trimmed = (rawBaseUrl || '').trim();
  if (!trimmed) {
    return {
      normalizedBaseUrl: '',
      chatUrl: '',
      modelsUrl: '',
      audioUrl: '',
    };
  }

  let normalizedBaseUrl: string;
  if (trimmed.endsWith('#')) {
    normalizedBaseUrl = trimmed.slice(0, -1).trim().replace(/\/+$/, '');
  } else {
    let base = trimmed.replace(/\/+$/, '');
    if (/\/chat\/completions$/i.test(base)) {
      base = base.replace(/\/chat\/completions$/i, '');
    }
    try {
      const parsed = new URL(base);
      if (parsed.pathname === '' || parsed.pathname === '/') {
        base = `${base}/v1`;
      }
    } catch {
      // Keep raw string when URL is partial while user is typing
    }
    normalizedBaseUrl = base;
  }

  return {
    normalizedBaseUrl,
    chatUrl: normalizedBaseUrl ? `${normalizedBaseUrl}/chat/completions` : '',
    modelsUrl: normalizedBaseUrl ? `${normalizedBaseUrl}/models` : '',
    audioUrl: normalizedBaseUrl ? `${normalizedBaseUrl}/audio/transcriptions` : '',
  };
}

export function buildAuthHeaders(config: ApiConfig, includeJsonContentType = true): Record<string, string> {
  const headers: Record<string, string> = {};
  if (includeJsonContentType) {
    headers['Content-Type'] = 'application/json';
  }

  const key = config.apiKey.trim();
  if (key) {
    if (config.authHeaderType === 'x-api-key') {
      headers['x-api-key'] = key;
    } else {
      headers['Authorization'] = `Bearer ${key}`;
    }
  }

  if (config.provider === 'openrouter') {
    headers['HTTP-Referer'] = typeof window !== 'undefined' ? window.location.origin : 'https://skyloom.local';
    headers['X-Title'] = 'SkyLoom Apparel Trade English';
  }

  if (config.customHeadersJson && config.customHeadersJson.trim()) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(config.customHeadersJson.trim());
    } catch {
      throw new Error('高级选项中的「自定义请求头 JSON」格式无效，请检查是否为合法 JSON 对象（如 {"X-Group":"vip"}）。');
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('「自定义请求头 JSON」必须为键值对象，例如 {"X-Custom-Header": "value"}。');
    }
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (k.trim() && v !== undefined && v !== null) {
        headers[k.trim()] = String(v);
      }
    }
  }

  return headers;
}

export function extractJsonBlock(raw: string): string {
  const withoutThink = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const fenced = withoutThink.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  const firstBrace = withoutThink.indexOf('{');
  const lastBrace = withoutThink.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return withoutThink.slice(firstBrace, lastBrace + 1);
  }
  const firstBracket = withoutThink.indexOf('[');
  const lastBracket = withoutThink.lastIndexOf(']');
  if (firstBracket !== -1 && lastBracket > firstBracket) {
    return withoutThink.slice(firstBracket, lastBracket + 1);
  }
  return withoutThink;
}

function mergeSystemRoleIntoUser(messages: OpenAIMessage[]): OpenAIMessage[] {
  const systemParts: string[] = [];
  const rest: OpenAIMessage[] = [];
  for (const m of messages) {
    if (m.role === 'system') {
      if (m.content.trim()) systemParts.push(m.content.trim());
    } else {
      rest.push({ ...m });
    }
  }
  if (systemParts.length === 0) return rest;

  const prefix = `[System Instruction]\n${systemParts.join('\n\n')}`;
  const firstUserIdx = rest.findIndex((m) => m.role === 'user');
  if (firstUserIdx !== -1) {
    rest[firstUserIdx] = {
      ...rest[firstUserIdx],
      content: `${prefix}\n\n${rest[firstUserIdx].content}`,
    };
    return rest;
  }
  return [{ role: 'user', content: prefix }, ...rest];
}

function extractMessageText(choice: {
  message?: {
    content?: string | Array<{ type?: string; text?: string }>;
    reasoning_content?: string;
  };
}): string {
  const msg = choice?.message;
  if (!msg) return '';
  if (typeof msg.content === 'string' && msg.content.trim()) {
    return msg.content;
  }
  if (Array.isArray(msg.content)) {
    const joined = msg.content
      .map((part) => (typeof part?.text === 'string' ? part.text : ''))
      .filter(Boolean)
      .join('\n');
    if (joined.trim()) return joined;
  }
  if (typeof msg.reasoning_content === 'string' && msg.reasoning_content.trim()) {
    return msg.reasoning_content;
  }
  return '';
}

function formatApiHttpError(status: number, detail: string, statusText: string, model: string): string {
  const cleanDetail = detail || statusText;
  if (status === 401) {
    return `鉴权失败 (401)：API Key 无效、已过期或前后有多余空格。详情：${cleanDetail}`;
  }
  if (status === 403) {
    return `权限不足 (403)：当前 Key 无权访问该接口或分组。详情：${cleanDetail}`;
  }
  if (status === 404 || /model|不支持模型|not found/i.test(cleanDetail)) {
    return `API 请求失败 (${status}): ${cleanDetail}。提示：请确认填写的是精确模型 ID（如 agnes-2.5-pro 而非显示名），或点击上方「拉取模型」直接选择当前 Key 可用模型。`;
  }
  if (status === 429) {
    return `请求超限或余额不足 (429)：请稍后再试或检查中转站额度。详情：${cleanDetail}`;
  }
  return `API 请求失败 (${status}): ${cleanDetail || `模型 ${model} 调用失败`}`;
}

export async function fetchAvailableModels(config: ApiConfig): Promise<string[]> {
  if (!config.baseUrl.trim()) {
    throw new Error('请先填写 API Base URL，再拉取模型列表。');
  }
  if (!config.apiKey.trim()) {
    throw new Error('请先填写 API Key，再拉取当前分组可用模型。');
  }

  const { modelsUrl } = resolveOpenAIEndpoints(config.baseUrl);
  const headers = buildAuthHeaders(config, false);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  let response: Response;
  try {
    response = await fetch(modelsUrl, {
      method: 'GET',
      headers,
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('拉取模型超时（15秒），请检查网络或代理状态。');
    }
    throw new Error('网络请求被拦截或连接失败（可能是 CORS 跨域限制或 Base URL 不可达）。若浏览器无法拉取，可手动输入精确模型 ID 后点「测试连接」。');
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    let detail = errText.slice(0, 200);
    try {
      const parsed = JSON.parse(errText) as { error?: { message?: string }; message?: string };
      detail = parsed.error?.message || parsed.message || detail;
    } catch {
      // keep raw
    }
    if (response.status === 401 || response.status === 403) {
      throw new Error(`拉取模型失败 (${response.status})：API Key 无效或无权限。${detail}`);
    }
    if (response.status === 404) {
      throw new Error(`该中转站未开放 /models 查询接口 (404)，请参考服务商文档手动填写模型 ID 后点「测试连接」。`);
    }
    throw new Error(`拉取模型失败 (${response.status})：${detail || response.statusText}`);
  }

  const json = (await response.json()) as {
    data?: Array<{ id?: string; name?: string } | string>;
    models?: Array<{ id?: string; name?: string } | string>;
  } | string[];

  const rawList = Array.isArray(json)
    ? json
    : Array.isArray(json.data)
      ? json.data
      : Array.isArray(json.models)
        ? json.models
        : [];

  const ids = new Set<string>();
  for (const item of rawList) {
    if (typeof item === 'string' && item.trim()) {
      ids.add(item.trim());
    } else if (item && typeof item === 'object') {
      const id = (item.id || item.name || '').trim();
      if (id) ids.add(id);
    }
  }

  if (ids.size === 0) {
    throw new Error('接口返回成功但模型列表为空，请检查 Key 所属分组权限或手动输入模型 ID。');
  }

  const nonChatPattern = /(embedding|embed|tts|whisper|dall-e|rerank|moderation|speech|audio|video)/i;
  return Array.from(ids).sort((a, b) => {
    const aNon = nonChatPattern.test(a) ? 1 : 0;
    const bNon = nonChatPattern.test(b) ? 1 : 0;
    if (aNon !== bNon) return aNon - bNon;
    return a.localeCompare(b);
  });
}

export async function callChatCompletion(
  config: ApiConfig,
  messages: OpenAIMessage[],
  options?: { temperature?: number; maxTokens?: number; timeoutMs?: number }
): Promise<string> {
  if (!config.apiKey.trim()) {
    throw new Error('请先点击右上角「配置 API」填写你的 API Key（仅保存在本地浏览器）。');
  }
  if (!config.baseUrl.trim() || !config.model.trim()) {
    throw new Error('API Base URL 或模型名称不能为空，请在「配置 API」中补全。');
  }

  const { chatUrl } = resolveOpenAIEndpoints(config.baseUrl);
  const headers = buildAuthHeaders(config, true);
  const effectiveMessages = config.disableSystemRole ? mergeSystemRoleIntoUser(messages) : messages;
  const timeoutMs = options?.timeoutMs ?? 45000;

  const executeRequest = async (includeTemperature: boolean): Promise<Response> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const body: Record<string, unknown> = {
      model: config.model.trim(),
      messages: effectiveMessages,
      max_tokens: options?.maxTokens ?? 1800,
    };
    if (includeTemperature) {
      body.temperature = options?.temperature ?? 0.5;
    }

    try {
      return await fetch(chatUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw new Error(`API 请求超时（${Math.round(timeoutMs / 1000)}秒），请检查网络或尝试切换更快的模型。`);
      }
      throw new Error('网络请求失败或被浏览器 CORS 跨域策略拦截，请检查 Base URL 地址、网络代理，或确认中转站是否允许网页端跨域直连。');
    } finally {
      clearTimeout(timer);
    }
  };

  let response = await executeRequest(true);
  if (!response.ok && response.status === 400) {
    const errTextFirst = await response.text().catch(() => '');
    if (/temperature/i.test(errTextFirst)) {
      response = await executeRequest(false);
    } else {
      let detail = errTextFirst.slice(0, 240);
      try {
        const parsed = JSON.parse(errTextFirst) as { error?: { message?: string }; message?: string };
        detail = parsed.error?.message || parsed.message || detail;
      } catch {
        // keep raw
      }
      throw new Error(formatApiHttpError(response.status, detail, response.statusText, config.model.trim()));
    }
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    let detail = errText.slice(0, 240);
    try {
      const parsed = JSON.parse(errText) as { error?: { message?: string }; message?: string };
      detail = parsed.error?.message || parsed.message || detail;
    } catch {
      // keep raw
    }
    throw new Error(formatApiHttpError(response.status, detail, response.statusText, config.model.trim()));
  }

  const data = (await response.json()) as {
    choices?: Array<{
      message?: {
        content?: string | Array<{ type?: string; text?: string }>;
        reasoning_content?: string;
      };
    }>;
  };
  const content = data.choices?.[0] ? extractMessageText(data.choices[0]) : '';
  if (!content.trim()) {
    throw new Error('模型未返回有效文本内容，请检查所选模型名称（若为推理模型可切换标准对话模型重试）。');
  }
  return content;
}

export async function callLlmJson<T>(
  config: ApiConfig,
  messages: OpenAIMessage[],
  options?: { temperature?: number; maxTokens?: number }
): Promise<T> {
  const raw = await callChatCompletion(config, messages, options);
  const cleaned = extractJsonBlock(raw);
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new Error('AI 返回格式解析失败，请点击重试或切换更稳定的对话模型。');
  }
}

export async function testApiConnection(config: ApiConfig): Promise<{ ok: boolean; latencyMs: number; reply: string }> {
  const start = performance.now();
  const reply = await callChatCompletion(
    config,
    [
      { role: 'system', content: 'You are a connectivity test assistant. Reply with "OK" only.' },
      { role: 'user', content: 'Ping' },
    ],
    { temperature: 0, maxTokens: 32, timeoutMs: 15000 }
  );
  return {
    ok: true,
    latencyMs: Math.round(performance.now() - start),
    reply: reply.trim().slice(0, 40),
  };
}

/**
 * Transcribe lossless 16kHz 16-bit Mono WAV via Gemini native multimodal or OpenAI-compatible Whisper endpoint.
 */
export async function transcribeWavAudio(
  config: ApiConfig,
  wavBlob: Blob,
  wavBase64: string
): Promise<string> {
  if (!config.apiKey.trim()) {
    throw new Error('未配置 API Key，已建议改用「浏览器免费语音识别」。');
  }

  // Gemini supports native WAV audio transcription via generateContent
  if (config.provider === 'gemini') {
    const model = config.model.trim() || 'gemini-2.0-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(config.apiKey.trim())}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: 'Transcribe the spoken English apparel trade sentence accurately. Return ONLY the English transcript without quotes or explanation.',
              },
              {
                inlineData: {
                  mimeType: 'audio/wav',
                  data: wavBase64,
                },
              },
            ],
          },
        ],
      }),
    });
    if (!res.ok) {
      throw new Error(`Gemini 语音转写失败 (${res.status})，可改用浏览器免费语音识别。`);
    }
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) throw new Error('未能从录音中识别到清晰语音，请重试。');
    return text;
  }

  // OpenAI / SiliconFlow / compatible /audio/transcriptions
  const { audioUrl } = resolveOpenAIEndpoints(config.baseUrl);
  const whisperModel =
    config.whisperModel ||
    (config.provider === 'siliconflow' ? 'FunAudioLLM/SenseVoiceSmall' : 'whisper-1');

  const form = new FormData();
  form.append('file', wavBlob, 'recording_16k.wav');
  form.append('model', whisperModel);
  form.append('language', 'en');

  const headers = buildAuthHeaders(config, false);
  const res = await fetch(audioUrl, {
    method: 'POST',
    headers,
    body: form,
  });

  if (!res.ok) {
    throw new Error(`当前服务商 (${config.provider}) 不支持 /audio/transcriptions (${res.status})，请直接使用「浏览器免费语音识别」。`);
  }
  const data = (await res.json()) as { text?: string };
  if (!data.text?.trim()) {
    throw new Error('录音转写为空，请靠近麦克风重说一次。');
  }
  return data.text.trim();
}

export async function generateTermCardWithAI(
  config: ApiConfig,
  query: string
): Promise<TermCard> {
  const result = await callLlmJson<{
    category: Exclude<GlossaryCategoryId, 'all'>;
    en: string;
    zh: string;
    ipa: string;
    definition: string;
    exampleEn: string;
    exampleZh: string;
    pitfall: string;
    tags: string[];
  }>(config, [
    {
      role: 'system',
      content: `你是资深全品类服装外贸英文与工艺专家。用户输入一个中文或英文服装术语，请生成一张专业双语词卡，严格返回 JSON（不要多余文字）：
{
  "category": "styles|fabrics|fit_parts|sewing_craft|outdoor_down|denim_wash|active_seamless|costing_docs|bulk_aql 中选最匹配的一个",
  "en": "标准英文术语",
  "zh": "精准服装外贸中文翻译",
  "ipa": "/音标/",
  "definition": "面向外贸业务员和跟单的简明专业释义（含工艺或核价意义）",
  "exampleEn": "真实外贸邮件或谈判英文例句",
  "exampleZh": "对应自然中文翻译",
  "pitfall": "大货生产/核价/验货中最容易踩坑的实操提醒（1-2句）",
  "tags": ["标签1", "标签2", "标签3"]
}`,
    },
    { role: 'user', content: `请为服装外贸术语「${query}」生成专业词卡。` },
  ]);

  const validCats: Array<Exclude<GlossaryCategoryId, 'all'>> = [
    'styles',
    'fabrics',
    'fit_parts',
    'sewing_craft',
    'outdoor_down',
    'denim_wash',
    'active_seamless',
    'costing_docs',
    'bulk_aql',
  ];
  const category = validCats.includes(result.category) ? result.category : 'fabrics';

  return {
    id: `custom-term-${Date.now()}`,
    category,
    en: result.en || query,
    zh: result.zh || query,
    ipa: result.ipa || '',
    definition: result.definition || '',
    exampleEn: result.exampleEn || '',
    exampleZh: result.exampleZh || '',
    pitfall: result.pitfall || '确认大货前务必与买手书面锁定标准样与公差。',
    tags: Array.isArray(result.tags) ? result.tags.slice(0, 4) : ['AI生成'],
    isCustom: true,
  };
}

export async function lookupQuickDictWithAI(config: ApiConfig, query: string): Promise<DictEntry> {
  const result = await callLlmJson<{
    en: string;
    zh: string;
    ipa: string;
    partOfSpeech: string;
    tradeContext: string;
    exampleEn: string;
    exampleZh: string;
    pitfall: string;
    relatedTerms: string[];
  }>(config, [
    {
      role: 'system',
      content: `你是服装外贸快查词典助手。用户输入任意中文或英文词汇，请聚焦服装外贸、面料、打样、核价、船务、QC 语境，严格返回 JSON：
{
  "en": "标准英文",
  "zh": "精准中文释义",
  "ipa": "/音标/",
  "partOfSpeech": "n. / v. / adj. / phrase",
  "tradeContext": "在服装外贸邮件、Tech Pack 或大货验货中的具体用法说明",
  "exampleEn": "一句地道外贸英文例句",
  "exampleZh": "中文翻译",
  "pitfall": "一句避坑提示（容易误译或易忽略的贸易/工艺风险）",
  "relatedTerms": ["相关英文术语1", "相关英文术语2", "相关英文术语3"]
}`,
    },
    { role: 'user', content: `查询词汇：${query}` },
  ]);

  return {
    id: `dict-${Date.now()}`,
    query,
    en: result.en || query,
    zh: result.zh || query,
    ipa: result.ipa || '',
    partOfSpeech: result.partOfSpeech || 'term',
    tradeContext: result.tradeContext || '',
    exampleEn: result.exampleEn || '',
    exampleZh: result.exampleZh || '',
    pitfall: result.pitfall || '',
    relatedTerms: Array.isArray(result.relatedTerms) ? result.relatedTerms.slice(0, 4) : [],
    createdAt: Date.now(),
  };
}

export interface RoleplayTurnResponse {
  buyerReplyEn: string;
  buyerReplyZh: string;
  stageIndex: number; // 0..5
  coach: CoachFeedback;
  suggestions: ReplySuggestion[];
}

export async function runRoleplayTurnWithAI(
  config: ApiConfig,
  scenario: RoleplayScenario,
  history: ChatMessage[],
  userMessage: string,
  currentStage: number
): Promise<RoleplayTurnResponse> {
  const transcript = history
    .slice(-8)
    .map((m) => `${m.role === 'buyer' ? 'Buyer' : 'Supplier(User)'}: ${m.en}`)
    .join('\n');

  const res = await callLlmJson<RoleplayTurnResponse>(
    config,
    [
      {
        role: 'system',
        content: `你是服装外贸多轮实战对练系统的双角色引擎（海外专业买手 + 外贸英文教练）。
场景：${scenario.title}
买手人设：${scenario.buyerPersona}
谈判目标：${scenario.goal}
6阶段谈判进度索引（0~5）：
0: 破冰摸底 | 1: 规格/工艺确认 | 2: 报价与MOQ博弈 | 3: 打样与交期锁定 | 4: 验货/条款风控 | 5: 成交收口

请根据历史对话和用户（供应商业务员）的最新英文回复，完成三件事并严格输出 JSON：
1. coach：点评用户最新回复（语法、语气、外贸专业度），给出 1-100 评分和一句更地道的「外贸老手改写句」（authenticRewrite + authenticRewriteZh），如有大货风险给 pitfallWarning。
2. buyerReplyEn & buyerReplyZh：以真实海外品牌买手身份自然推进下一轮对话，提出合理追问、反压价或细节核对，并更新 stageIndex (0~5)。
3. suggestions：为用户的下一轮回复提供恰好 3 条不同策略的可选英文方案（如：稳健专业 / 灵活让步换量 / 守底线反问）。

严格 JSON 格式：
{
  "buyerReplyEn": "买手英文回复",
  "buyerReplyZh": "买手中文翻译",
  "stageIndex": 1,
  "coach": {
    "score": 86,
    "grammarNotes": "简明中文点评（语法与表达）",
    "tradeTip": "简明中文商务谈判策略建议",
    "authenticRewrite": "More natural and professional English rewrite of the user's reply.",
    "authenticRewriteZh": "地道改写句的中文意思",
    "pitfallWarning": "可选：大货避坑提示（若无则留空字符串）"
  },
  "suggestions": [
    { "label": "策略1名称", "tone": "专业稳健", "en": "English reply option 1", "zh": "中文翻译1" },
    { "label": "策略2名称", "tone": "以量换价", "en": "English reply option 2", "zh": "中文翻译2" },
    { "label": "策略3名称", "tone": "锁定风控", "en": "English reply option 3", "zh": "中文翻译3" }
  ]
}`,
      },
      {
        role: 'user',
        content: `当前阶段索引：${currentStage}\n历史对话：\n${transcript}\n\n用户最新回复：\n${userMessage}`,
      },
    ],
    { temperature: 0.65, maxTokens: 1800 }
  );

  return {
    buyerReplyEn: res.buyerReplyEn || 'Thanks for the update. Could you share the breakdown of fabric and CM cost?',
    buyerReplyZh: res.buyerReplyZh || '谢谢更新，能分享一下面料和加工费的成本拆解吗？',
    stageIndex: Math.min(5, Math.max(0, Number.isFinite(res.stageIndex) ? res.stageIndex : currentStage)),
    coach: {
      score: Math.min(100, Math.max(40, res.coach?.score ?? 82)),
      grammarNotes: res.coach?.grammarNotes || '表达清晰，能够准确传达核心意思。',
      tradeTip: res.coach?.tradeTip || '建议补充明确的时间节点或起订量前提条件。',
      authenticRewrite: res.coach?.authenticRewrite || userMessage,
      authenticRewriteZh: res.coach?.authenticRewriteZh || '',
      pitfallWarning: res.coach?.pitfallWarning || '',
    },
    suggestions: Array.isArray(res.suggestions) && res.suggestions.length > 0 ? res.suggestions.slice(0, 3) : scenario.defaultSuggestions,
  };
}

export async function refreshSuggestionsWithAI(
  config: ApiConfig,
  scenario: RoleplayScenario,
  lastBuyerMessage: string
): Promise<ReplySuggestion[]> {
  const res = await callLlmJson<{ suggestions: ReplySuggestion[] }>(
    config,
    [
      {
        role: 'system',
        content: `你是资深服装外贸销售总监。针对买手的最新一句话，为供应商业务员生成 3 条全新角度的高情商英文回复方案，严格返回 JSON：
{
  "suggestions": [
    { "label": "简短策略名", "tone": "语气标签", "en": "地道英文回复", "zh": "中文翻译" }
  ]
}`,
      },
      {
        role: 'user',
        content: `场景：${scenario.title}\n买手刚说：${lastBuyerMessage}\n请换一批 3 条不同策略的英文回复方案。`,
      },
    ],
    { temperature: 0.85, maxTokens: 900 }
  );

  if (!Array.isArray(res.suggestions) || res.suggestions.length === 0) {
    throw new Error('未能生成新的回复方案，请重试。');
  }
  return res.suggestions.slice(0, 3);
}

export async function generateCustomScenarioWithAI(
  config: ApiConfig,
  brief: string
): Promise<RoleplayScenario> {
  const res = await callLlmJson<{
    title: string;
    buyerRole: string;
    category: string;
    difficulty: '基础' | '进阶' | '高压';
    openingBuyerEn: string;
    openingBuyerZh: string;
    buyerPersona: string;
    goal: string;
    defaultSuggestions: ReplySuggestion[];
  }>(config, [
    {
      role: 'system',
      content: `你是服装外贸实战情景设计师。根据用户描述的需求，生成一个真实可演练的买手对练场景，严格返回 JSON：
{
  "title": "场景标题（12字内）",
  "buyerRole": "买手身份，如 德国户外品牌采购经理",
  "category": "品类，如 冲锋衣/针织/牛仔/单证",
  "difficulty": "基础|进阶|高压",
  "openingBuyerEn": "买手开场英文（2-3句，带具体外贸细节）",
  "openingBuyerZh": "买手开场中文翻译",
  "buyerPersona": "买手性格与谈判关注点",
  "goal": "业务员在本场对练的核心目标",
  "defaultSuggestions": [
    { "label": "稳健响应", "tone": "专业", "en": "英文方案1", "zh": "中文1" },
    { "label": "以量换价", "tone": "灵活", "en": "英文方案2", "zh": "中文2" },
    { "label": "反问核实", "tone": "风控", "en": "英文方案3", "zh": "中文3" }
  ]
}`,
    },
    { role: 'user', content: `请为以下需求生成实战场景：${brief}` },
  ]);

  return {
    id: `custom-sc-${Date.now()}`,
    title: res.title || '自定义外贸对练',
    buyerRole: res.buyerRole || '海外品牌买手',
    category: res.category || '自定义',
    difficulty: res.difficulty === '基础' || res.difficulty === '高压' ? res.difficulty : '进阶',
    openingBuyerEn: res.openingBuyerEn || 'Hi, we reviewed your quote and need to discuss fabric spec and lead time.',
    openingBuyerZh: res.openingBuyerZh || '你好，我们看了你们的报价，想进一步讨论面料规格和交期。',
    buyerPersona: res.buyerPersona || '注重品质与交期的专业买手',
    goal: res.goal || '准确核实规格并守住合理利润',
    defaultSuggestions:
      Array.isArray(res.defaultSuggestions) && res.defaultSuggestions.length > 0
        ? res.defaultSuggestions.slice(0, 3)
        : [
            {
              label: '专业确认',
              tone: '稳健',
              en: 'Thanks for your feedback. Could you share your target price and exact order breakdown so we can optimize the fabric option?',
              zh: '感谢反馈，能否分享您的目标价和具体分色分码数量，我们为您优化面料方案？',
            },
          ],
    isCustom: true,
  };
}

export async function decodeInquiryWithAI(
  config: ApiConfig,
  rawText: string
): Promise<InquiryAnalysisResult> {
  const res = await callLlmJson<{
    title: string;
    summary: string;
    specs: Array<{
      item: string;
      enDetail: string;
      zhDetail: string;
      needsConfirm: boolean;
      note?: string;
    }>;
    risks: string[];
    replyDraftEn: string;
    replyDraftZh: string;
  }>(
    config,
    [
      {
        role: 'system',
        content: `你是拥有 15 年经验的全品类服装外贸跟单总监。请深度解码客户发来的英文询盘/Tech Pack 片段，提炼双语规格表、标注缺失或模糊的「需确认项」（needsConfirm: true）、列出大货风险预警，并起草一封高专业度、可直接发送的英文回复邮件。
严格输出 JSON：
{
  "title": "简短询盘标题（如：德国户外3L硬壳冲锋衣询盘）",
  "summary": "一句话核心商机与订单评估",
  "specs": [
    { "item": "项目名（如 款式/面料/克重/工艺/数量/交期/测试/贸易条款）", "enDetail": "原文或标准英文规格", "zhDetail": "中文解读", "needsConfirm": true, "note": "若需确认，说明原因" }
  ],
  "risks": ["大货避坑/核价风险点1", "风险点2", "风险点3"],
  "replyDraftEn": "完整英文回复草稿（含礼貌开场、专业确认清单、下一步动作）",
  "replyDraftZh": "回复草稿中文对照"
}`,
      },
      { role: 'user', content: `请解码以下外贸询盘：\n\n${rawText}` },
    ],
    { temperature: 0.4, maxTokens: 2200 }
  );

  return {
    id: `inq-${Date.now()}`,
    title: res.title || '外贸询盘解码报告',
    rawText,
    summary: res.summary || '已完成规格提炼与风险评估。',
    specs: Array.isArray(res.specs) ? res.specs : [],
    risks: Array.isArray(res.risks) ? res.risks : [],
    replyDraftEn: res.replyDraftEn || '',
    replyDraftZh: res.replyDraftZh || '',
    createdAt: Date.now(),
  };
}
