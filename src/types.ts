export type TabId = 'roadmap' | 'glossary' | 'roleplay' | 'inquiry' | 'review';

export type ProviderId =
  | 'openai'
  | 'deepseek'
  | 'gemini'
  | 'agnes'
  | 'openrouter'
  | 'siliconflow'
  | 'qwen'
  | 'custom';

export type AuthHeaderType = 'bearer' | 'x-api-key';

export interface ApiConfig {
  provider: ProviderId;
  baseUrl: string;
  apiKey: string;
  model: string;
  whisperModel?: string;
  authHeaderType?: AuthHeaderType;
  customHeadersJson?: string;
  disableSystemRole?: boolean;
}

export type GlossaryCategoryId =
  | 'all'
  | 'styles'
  | 'fabrics'
  | 'fit_parts'
  | 'sewing_craft'
  | 'outdoor_down'
  | 'denim_wash'
  | 'active_seamless'
  | 'costing_docs'
  | 'bulk_aql';

export interface TermCard {
  id: string;
  category: Exclude<GlossaryCategoryId, 'all'>;
  en: string;
  zh: string;
  ipa: string;
  definition: string;
  exampleEn: string;
  exampleZh: string;
  pitfall: string;
  tags: string[];
  isCustom?: boolean;
}

export interface RoadmapDay {
  day: number;
  week: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  focusCategory: Exclude<GlossaryCategoryId, 'all'>;
  scenarioId: string;
  objectives: string[];
  keyTerms: string[];
  pitfallTip: string;
  dailyTask: string;
}

export interface RoleplayScenario {
  id: string;
  title: string;
  buyerRole: string;
  category: string;
  difficulty: '基础' | '进阶' | '高压';
  openingBuyerEn: string;
  openingBuyerZh: string;
  buyerPersona: string;
  goal: string;
  defaultSuggestions: ReplySuggestion[];
  isCustom?: boolean;
}

export interface ReplySuggestion {
  label: string;
  en: string;
  zh: string;
  tone: string;
}

export interface CoachFeedback {
  score: number;
  grammarNotes: string;
  tradeTip: string;
  authenticRewrite: string;
  authenticRewriteZh: string;
  pitfallWarning?: string;
}

export interface ChatMessage {
  id: string;
  role: 'buyer' | 'user';
  en: string;
  zh?: string;
  stageIndex?: number;
  coach?: CoachFeedback;
  suggestions?: ReplySuggestion[];
  timestamp: number;
}

export interface SavedExpression {
  id: string;
  en: string;
  zh: string;
  source: string;
  createdAt: number;
}

export interface InquirySpecRow {
  item: string;
  enDetail: string;
  zhDetail: string;
  needsConfirm: boolean;
  note?: string;
}

export interface InquiryAnalysisResult {
  id: string;
  title: string;
  rawText: string;
  summary: string;
  specs: InquirySpecRow[];
  risks: string[];
  replyDraftEn: string;
  replyDraftZh: string;
  createdAt: number;
}

export interface DictEntry {
  id: string;
  query: string;
  en: string;
  zh: string;
  ipa: string;
  partOfSpeech: string;
  tradeContext: string;
  exampleEn: string;
  exampleZh: string;
  pitfall: string;
  relatedTerms: string[];
  createdAt: number;
}

export interface LearningProgress {
  version: number;
  completedDays: number[];
  starredTermIds: string[];
  masteredTermIds: string[];
  customTerms: TermCard[];
  customScenarios: RoleplayScenario[];
  savedExpressions: SavedExpression[];
  inquiryHistory: InquiryAnalysisResult[];
  checkedChecklistIds: string[];
  dictHistory: DictEntry[];
  streakDays: number;
  lastActiveDate: string;
  totalRoleplayTurns: number;
}
