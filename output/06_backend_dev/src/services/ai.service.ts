import { openai, DEFAULT_MODEL } from '../config/openai';
import { logger } from '../utils/logger';
import { Task } from '../types/models';

// ── 입력/출력 타입 ────────────────────────────────────

export interface FinancialData {
  revenue: number[];
  costs: number[];
  periods: string[];
  currency?: string;
}

export interface CustomerData {
  customerId: string;
  name: string;
  segment: string;
  purchaseCount: number;
  totalSpent: number;
  lastPurchaseDate: string;
  communicationFrequency?: number;
}

export interface InventoryData {
  productName: string;
  currentStock: number;
  averageDailyUsage: number;
  leadTimeDays: number;
  safetyStockDays?: number;
}

export interface MarketAnalysisResult {
  summary: string;
  marketSize: string;
  growthRate: string;
  trends: string[];
  opportunities: string[];
  threats: string[];
  rawContent: string;
}

export interface CompetitorAnalysisResult {
  swot: { strengths: string[]; weaknesses: string[]; opportunities: string[]; threats: string[] };
  competitorSummaries: { name: string; strengths: string[]; weaknesses: string[] }[];
  recommendations: string[];
  rawContent: string;
}

export interface FinancialForecastResult {
  projectedRevenue: number[];
  projectedCosts: number[];
  breakEvenPoint: string;
  insights: string[];
  rawContent: string;
}

export interface ChurnRiskResult {
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  keyFactors: string[];
  recommendations: string[];
  rawContent: string;
}

export interface UpsellOpportunityResult {
  recommendedProducts: string[];
  conversionProbability: number;
  reasoning: string;
  rawContent: string;
}

export interface MarketingCopyResult {
  copies: { channel: string; content: string; hashtags?: string[] }[];
  rawContent: string;
}

export interface TaskPriorityResult {
  prioritizedTasks: { id: string; title: string; priority: string; reasoning: string }[];
  rawContent: string;
}

export interface ReorderPointResult {
  reorderPoint: number;
  safetyStock: number;
  recommendedOrderQuantity: number;
  reasoning: string;
  rawContent: string;
}

export interface ShortsScene {
  order: number;
  duration: number;
  narration: string;
  visualNote: string;
}

export interface ShortsContentResult {
  title: string;
  script: string;
  scenes: ShortsScene[];
  hashtags: string[];
  thumbnailText: string;
  callToAction: string;
  rawContent: string;
}

// ── 헬퍼 ──────────────────────────────────────────────

const extractJson = <T>(content: string, fallback: T): T => {
  try {
    const match = content.match(/```json\n?([\s\S]*?)\n?```/) ||
                  content.match(/(\{[\s\S]*\})/);
    if (match) return JSON.parse(match[1]) as T;
  } catch {
    // fallback 사용
  }
  return fallback;
};

const chatComplete = async (systemPrompt: string, userPrompt: string): Promise<string> => {
  const response = await openai.chat.completions.create({
    model: DEFAULT_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.7,
    max_completion_tokens: 2000,
  });
  return response.choices[0]?.message?.content || '';
};

// ── AIService ─────────────────────────────────────────

export class AIService {

  // 5.3 시장 분석
  async generateMarketAnalysis(
    industry: string,
    targetMarket: string,
  ): Promise<MarketAnalysisResult> {
    logger.debug(`generateMarketAnalysis: ${industry} / ${targetMarket}`);
    const content = await chatComplete(
      '당신은 전문 비즈니스 분석가입니다. 분석 결과를 JSON 형식으로 반환해주세요.',
      `${industry} 산업의 ${targetMarket} 시장을 분석해주세요.
JSON 형식: {"summary":"...","marketSize":"...","growthRate":"...","trends":[...],"opportunities":[...],"threats":[...]}`,
    );
    const parsed = extractJson<Omit<MarketAnalysisResult, 'rawContent'>>(content, {
      summary: content, marketSize: '', growthRate: '', trends: [], opportunities: [], threats: [],
    });
    return { ...parsed, rawContent: content };
  }

  // 5.4 경쟁사 분석 + SWOT
  async generateCompetitorAnalysis(
    competitors: string[],
    myBusiness: string,
  ): Promise<CompetitorAnalysisResult> {
    logger.debug(`generateCompetitorAnalysis: ${myBusiness}`);
    const content = await chatComplete(
      '당신은 전략 컨설턴트입니다. SWOT 분석과 경쟁사 비교를 JSON 형식으로 반환해주세요.',
      `내 비즈니스: ${myBusiness}\n경쟁사: ${competitors.join(', ')}\n
JSON 형식: {"swot":{"strengths":[...],"weaknesses":[...],"opportunities":[...],"threats":[...]},"competitorSummaries":[{"name":"...","strengths":[...],"weaknesses":[...]}],"recommendations":[...]}`,
    );
    const parsed = extractJson<Omit<CompetitorAnalysisResult, 'rawContent'>>(content, {
      swot: { strengths: [], weaknesses: [], opportunities: [], threats: [] },
      competitorSummaries: [], recommendations: [],
    });
    return { ...parsed, rawContent: content };
  }

  // 5.5 재무 예측
  async generateFinancialForecast(
    historicalData: FinancialData,
  ): Promise<FinancialForecastResult> {
    logger.debug('generateFinancialForecast');
    const content = await chatComplete(
      '당신은 재무 분석 전문가입니다. 데이터 기반 예측을 JSON 형식으로 반환해주세요.',
      `과거 데이터: 매출=${historicalData.revenue.join(',')}, 비용=${historicalData.costs.join(',')}, 기간=${historicalData.periods.join(',')}
향후 3개 기간 예측을 JSON으로:
{"projectedRevenue":[...],"projectedCosts":[...],"breakEvenPoint":"...","insights":[...]}`,
    );
    const parsed = extractJson<Omit<FinancialForecastResult, 'rawContent'>>(content, {
      projectedRevenue: [], projectedCosts: [], breakEvenPoint: '', insights: [],
    });
    return { ...parsed, rawContent: content };
  }

  // 5.6 고객 이탈 예측
  async predictChurnRisk(customerData: CustomerData): Promise<ChurnRiskResult> {
    logger.debug(`predictChurnRisk: ${customerData.customerId}`);
    const content = await chatComplete(
      '당신은 CRM 전문가입니다. 고객 이탈 위험을 JSON 형식으로 분석해주세요.',
      `고객 정보: 세그먼트=${customerData.segment}, 구매횟수=${customerData.purchaseCount}, 총지출=${customerData.totalSpent}, 마지막구매=${customerData.lastPurchaseDate}
JSON: {"riskScore":0~100,"riskLevel":"low|medium|high","keyFactors":[...],"recommendations":[...]}`,
    );
    const parsed = extractJson<Omit<ChurnRiskResult, 'rawContent'>>(content, {
      riskScore: 50, riskLevel: 'medium', keyFactors: [], recommendations: [],
    });
    return { ...parsed, rawContent: content };
  }

  // 5.6 업셀링 기회 분석
  async analyzeUpsellOpportunity(customerData: CustomerData): Promise<UpsellOpportunityResult> {
    logger.debug(`analyzeUpsellOpportunity: ${customerData.customerId}`);
    const content = await chatComplete(
      '당신은 영업 전략 전문가입니다. 업셀링 기회를 JSON 형식으로 분석해주세요.',
      `고객: 세그먼트=${customerData.segment}, 총지출=${customerData.totalSpent}, 구매횟수=${customerData.purchaseCount}
JSON: {"recommendedProducts":[...],"conversionProbability":0~1,"reasoning":"..."}`,
    );
    const parsed = extractJson<Omit<UpsellOpportunityResult, 'rawContent'>>(content, {
      recommendedProducts: [], conversionProbability: 0, reasoning: '',
    });
    return { ...parsed, rawContent: content };
  }

  // 5.7 마케팅 문구 생성 (채널별)
  async generateMarketingCopy(
    product: string,
    targetAudience: string,
    channels: string[],
  ): Promise<MarketingCopyResult> {
    logger.debug(`generateMarketingCopy: ${product}`);
    const content = await chatComplete(
      '당신은 크리에이티브 마케팅 전문가입니다. 채널별 맞춤 문구를 JSON 형식으로 작성해주세요.',
      `제품: ${product}\n타겟: ${targetAudience}\n채널: ${channels.join(', ')}
JSON: {"copies":[{"channel":"...","content":"...","hashtags":[...]}]}`,
    );
    const parsed = extractJson<Omit<MarketingCopyResult, 'rawContent'>>(content, { copies: [] });
    return { ...parsed, rawContent: content };
  }

  // 5.8 업무 우선순위 추천
  async prioritizeTasks(tasks: Pick<Task, 'id' | 'title' | 'priority' | 'dueDate'>[]): Promise<TaskPriorityResult> {
    logger.debug(`prioritizeTasks: ${tasks.length}개`);
    const taskList = tasks.map((t) => `- id:${t.id} title:${t.title} priority:${t.priority}`).join('\n');
    const content = await chatComplete(
      '당신은 생산성 전문가입니다. 업무 우선순위를 아이젠하워 매트릭스 기반으로 JSON 형식으로 추천해주세요.',
      `업무 목록:\n${taskList}\nJSON: {"prioritizedTasks":[{"id":"...","title":"...","priority":"urgent_important|important|urgent|neither","reasoning":"..."}]}`,
    );
    const parsed = extractJson<Omit<TaskPriorityResult, 'rawContent'>>(content, { prioritizedTasks: [] });
    return { ...parsed, rawContent: content };
  }

  // 16.2 유튜브 쇼츠 콘텐츠 생성
  async generateShortsContent(
    topic: string,
    targetAudience: string,
    duration: number,
    style: string,
  ): Promise<ShortsContentResult> {
    logger.debug(`generateShortsContent: ${topic} / ${duration}s / ${style}`);
    const styleMap: Record<string, string> = {
      informative: '정보형 (유용한 정보와 인사이트 제공)',
      entertaining: '오락형 (재미있고 흥미로운 콘텐츠)',
      promotional: '홍보형 (제품 또는 서비스 홍보)',
    };
    const content = await chatComplete(
      '당신은 유튜브 쇼츠 콘텐츠 전문 크리에이터입니다. 바이럴 가능성이 높은 쇼츠 콘텐츠를 JSON 형식으로 작성해주세요.',
      `주제: ${topic}
타겟 고객: ${targetAudience}
영상 길이: ${duration}초
콘텐츠 스타일: ${styleMap[style] ?? style}

아래 JSON 형식으로 반환해주세요:
{
  "title": "쇼츠 제목 (50자 이내, 호기심을 자극하는 제목)",
  "script": "전체 스크립트 (나레이션 포함 전문)",
  "scenes": [
    {
      "order": 1,
      "duration": 숫자(초),
      "narration": "해당 장면 나레이션/대사",
      "visualNote": "화면 연출 메모 (예: 자막 오버레이, 제품 클로즈업, 배경 설명)"
    }
  ],
  "hashtags": ["태그1", "태그2"],
  "thumbnailText": "썸네일에 들어갈 강렬한 한 줄 문구",
  "callToAction": "영상 말미 시청자 행동 유도 문구"
}`,
    );
    const parsed = extractJson<Omit<ShortsContentResult, 'rawContent'>>(content, {
      title: '',
      script: content,
      scenes: [],
      hashtags: [],
      thumbnailText: '',
      callToAction: '',
    });
    return { ...parsed, rawContent: content };
  }

  // 5.8 재주문 시점 제안
  async suggestReorderPoint(inventoryData: InventoryData): Promise<ReorderPointResult> {
    logger.debug(`suggestReorderPoint: ${inventoryData.productName}`);
    const content = await chatComplete(
      '당신은 재고 관리 전문가입니다. 재주문 시점을 JSON 형식으로 계산해주세요.',
      `제품: ${inventoryData.productName}, 현재재고: ${inventoryData.currentStock}, 일평균사용량: ${inventoryData.averageDailyUsage}, 리드타임: ${inventoryData.leadTimeDays}일
JSON: {"reorderPoint":숫자,"safetyStock":숫자,"recommendedOrderQuantity":숫자,"reasoning":"..."}`,
    );
    const parsed = extractJson<Omit<ReorderPointResult, 'rawContent'>>(content, {
      reorderPoint: 0, safetyStock: 0, recommendedOrderQuantity: 0, reasoning: '',
    });
    return { ...parsed, rawContent: content };
  }
}

export const aiService = new AIService();
