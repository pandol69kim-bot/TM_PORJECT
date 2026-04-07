import { db, FieldValue } from '../config/firebase';
import { aiService } from './ai.service';
import { paginateQuery } from '../utils/firestore';
import { logger } from '../utils/logger';
import type { MarketAnalysisInput } from '../models/marketAnalysis.schema';
import type { CompetitorAnalysisInput } from '../models/competitor.schema';
import type { FinancialDataInput } from '../models/financial.schema';
import type { PaginationInput } from '../models/customer.schema';

export class BusinessService {
  // ── 대시보드 KPI ────────────────────────────────────
  async getDashboardData(userId: string) {
    const [customerStats, campaignStats, taskStats, recentInsights] = await Promise.all([
      this.getCustomerStats(userId),
      this.getCampaignStats(userId),
      this.getTaskStats(userId),
      this.getRecentInsights(userId),
    ]);
    return { customers: customerStats, campaigns: campaignStats, tasks: taskStats, recentInsights };
  }

  private async getCustomerStats(userId: string) {
    const snap = await db.collection('customers').where('userId', '==', userId).get();
    const customers = snap.docs.map((d) => d.data());
    const total = customers.length;
    const bySegment = customers.reduce<Record<string, number>>((acc, c) => {
      const seg = (c.segment as string) || 'unknown';
      acc[seg] = (acc[seg] || 0) + 1;
      return acc;
    }, {});
    return { total, bySegment };
  }

  private async getCampaignStats(userId: string) {
    const snap = await db.collection('campaigns').where('userId', '==', userId).get();
    const campaigns = snap.docs.map((d) => d.data());
    const total = campaigns.length;
    const byStatus = campaigns.reduce<Record<string, number>>((acc, c) => {
      const status = (c.status as string) || 'unknown';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});
    return { total, byStatus };
  }

  private async getTaskStats(userId: string) {
    const snap = await db.collection('tasks').where('userId', '==', userId).get();
    const tasks = snap.docs.map((d) => d.data());
    const total = tasks.length;
    const byStatus = tasks.reduce<Record<string, number>>((acc, t) => {
      const status = (t.status as string) || 'unknown';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});
    return { total, byStatus };
  }

  private async getRecentInsights(userId: string) {
    // orderBy + where on different fields requires composite index → sort in memory instead
    const snap = await db
      .collection('marketAnalysis')
      .where('userId', '==', userId)
      .limit(20)
      .get();
    type InsightDoc = { id: string } & Record<string, unknown>;
    const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as InsightDoc));
    docs.sort((a, b) => {
      const aMs = (a['createdAt'] as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
      const bMs = (b['createdAt'] as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
      return bMs - aMs;
    });
    return docs.slice(0, 5);
  }

  // ── 시장 분석 CRUD ──────────────────────────────────
  async createMarketAnalysis(userId: string, data: MarketAnalysisInput) {
    logger.debug(`createMarketAnalysis: userId=${userId}`);
    const aiInsight = await aiService.generateMarketAnalysis(data.industry, data.targetMarket);
    const ref = await db.collection('marketAnalysis').add({
      userId,
      ...data,
      aiInsight,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return { id: ref.id, ...data, ...aiInsight, createdAt: new Date().toISOString() };
  }

  async getMarketAnalyses(userId: string, pagination: PaginationInput) {
    const result = await paginateQuery<Record<string, unknown>>(
      'marketAnalysis',
      { limit: pagination.limit, orderBy: { field: 'createdAt', direction: 'desc' } },
      [{ field: 'userId', operator: '==', value: userId }],
    );
    return {
      ...result,
      data: result.data.map((item) => {
        const { aiInsight, createdAt, updatedAt, ...rest } = item;
        return {
          ...rest,
          ...((aiInsight as Record<string, unknown>) || {}),
          createdAt: (createdAt as { toDate?: () => Date } | undefined)?.toDate?.()?.toISOString() ?? '',
        };
      }),
    };
  }

  async getMarketAnalysis(userId: string, analysisId: string) {
    const doc = await db.collection('marketAnalysis').doc(analysisId).get();
    if (!doc.exists) return null;
    const data = doc.data()!;
    if (data.userId !== userId) throw new Error('FORBIDDEN');
    const { aiInsight, createdAt, updatedAt, ...rest } = data;
    return {
      id: doc.id,
      ...rest,
      ...((aiInsight as Record<string, unknown>) || {}),
      createdAt: (createdAt as { toDate?: () => Date } | undefined)?.toDate?.()?.toISOString() ?? '',
    };
  }

  async updateMarketAnalysis(userId: string, analysisId: string, updates: Partial<MarketAnalysisInput>) {
    const existing = await this.getMarketAnalysis(userId, analysisId);
    if (!existing) throw new Error('NOT_FOUND');
    await db.collection('marketAnalysis').doc(analysisId).update({
      ...updates,
      updatedAt: FieldValue.serverTimestamp(),
    });
  }

  async deleteMarketAnalysis(userId: string, analysisId: string) {
    const existing = await this.getMarketAnalysis(userId, analysisId);
    if (!existing) throw new Error('NOT_FOUND');
    await db.collection('marketAnalysis').doc(analysisId).delete();
  }

  // ── 경쟁사 분석 ─────────────────────────────────────
  async createCompetitorAnalysis(userId: string, data: CompetitorAnalysisInput) {
    logger.debug(`createCompetitorAnalysis: userId=${userId}`);
    const aiInsight = await aiService.generateCompetitorAnalysis(data.competitors, data.myBusiness);
    const ref = await db.collection('competitorAnalysis').add({
      userId,
      ...data,
      aiInsight,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return { id: ref.id, ...data, ...aiInsight, createdAt: new Date().toISOString() };
  }

  async getCompetitorAnalyses(userId: string, pagination: PaginationInput) {
    const result = await paginateQuery<Record<string, unknown>>(
      'competitorAnalysis',
      { limit: pagination.limit, orderBy: { field: 'createdAt', direction: 'desc' } },
      [{ field: 'userId', operator: '==', value: userId }],
    );
    return {
      ...result,
      data: result.data.map((item) => {
        const { aiInsight, createdAt, updatedAt, ...rest } = item;
        return {
          ...rest,
          ...((aiInsight as Record<string, unknown>) || {}),
          createdAt: (createdAt as { toDate?: () => Date } | undefined)?.toDate?.()?.toISOString() ?? '',
        };
      }),
    };
  }

  async getCompetitorAnalysis(userId: string, analysisId: string) {
    const doc = await db.collection('competitorAnalysis').doc(analysisId).get();
    if (!doc.exists) return null;
    const data = doc.data()!;
    if (data.userId !== userId) throw new Error('FORBIDDEN');
    const { aiInsight, createdAt, updatedAt, ...rest } = data;
    return {
      id: doc.id,
      ...rest,
      ...((aiInsight as Record<string, unknown>) || {}),
      createdAt: (createdAt as { toDate?: () => Date } | undefined)?.toDate?.()?.toISOString() ?? '',
    };
  }

  // ── 재무 예측 ────────────────────────────────────────
  async createFinancialForecast(userId: string, data: FinancialDataInput) {
    logger.debug(`createFinancialForecast: userId=${userId}`);
    const aiInsight = await aiService.generateFinancialForecast({
      revenue: data.revenue,
      costs: data.costs,
      periods: data.periods,
      currency: data.currency,
    });
    const ref = await db.collection('financialForecasts').add({
      userId,
      ...data,
      aiInsight,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return { id: ref.id, ...data, ...aiInsight, createdAt: new Date().toISOString() };
  }

  async getFinancialForecasts(userId: string, pagination: PaginationInput) {
    const result = await paginateQuery<Record<string, unknown>>(
      'financialForecasts',
      { limit: pagination.limit, orderBy: { field: 'createdAt', direction: 'desc' } },
      [{ field: 'userId', operator: '==', value: userId }],
    );
    return {
      ...result,
      data: result.data.map((item) => {
        const { aiInsight, createdAt, updatedAt, ...rest } = item;
        return {
          ...rest,
          ...((aiInsight as Record<string, unknown>) || {}),
          createdAt: (createdAt as { toDate?: () => Date } | undefined)?.toDate?.()?.toISOString() ?? '',
        };
      }),
    };
  }

  async getFinancialForecast(userId: string, forecastId: string) {
    const doc = await db.collection('financialForecasts').doc(forecastId).get();
    if (!doc.exists) return null;
    const data = doc.data()!;
    if (data.userId !== userId) throw new Error('FORBIDDEN');
    const { aiInsight, createdAt, updatedAt, ...rest } = data;
    return {
      id: doc.id,
      ...rest,
      ...((aiInsight as Record<string, unknown>) || {}),
      createdAt: (createdAt as { toDate?: () => Date } | undefined)?.toDate?.()?.toISOString() ?? '',
    };
  }

  // ── 종합 보고서 ──────────────────────────────────────
  async generateReport(userId: string) {
    logger.debug(`generateReport: userId=${userId}`);
    const [marketAnalyses, competitorAnalyses, financialForecasts, dashboard] = await Promise.all([
      this.getMarketAnalyses(userId, { limit: 5 }),
      this.getCompetitorAnalyses(userId, { limit: 5 }),
      this.getFinancialForecasts(userId, { limit: 5 }),
      this.getDashboardData(userId),
    ]);
    return {
      generatedAt: new Date().toISOString(),
      dashboard,
      marketAnalyses: marketAnalyses.data,
      competitorAnalyses: competitorAnalyses.data,
      financialForecasts: financialForecasts.data,
    };
  }
}

export const businessService = new BusinessService();
