import { db, FieldValue } from '../config/firebase';
import { aiService } from './ai.service';
import { paginateQuery } from '../utils/firestore';
import { logger } from '../utils/logger';
import type { CampaignInput, CampaignUpdate, CampaignFilters, AICopyInput } from '../models/campaign.schema';
import type { Campaign } from '../types/models';

const COLLECTION = 'campaigns';

interface CampaignMetrics {
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  revenue: number;
}

export class MarketingService {
  // ── 캠페인 생성 (7.1) ───────────────────────────────
  async createCampaign(userId: string, data: CampaignInput): Promise<Campaign> {
    logger.debug(`createCampaign: userId=${userId}`);
    const docRef = await db.collection(COLLECTION).add({
      userId,
      ...data,
      status: 'draft',
      metrics: { impressions: 0, clicks: 0, conversions: 0, spend: 0, revenue: 0 },
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    const snap = await docRef.get();
    return { id: snap.id, ...snap.data() } as Campaign;
  }

  // ── 캠페인 목록 조회 (7.1) ──────────────────────────
  async getCampaigns(userId: string, filters: CampaignFilters) {
    logger.debug(`getCampaigns: userId=${userId}`);
    const queryFilters = [{ field: 'userId', operator: '==' as const, value: userId }];
    if (filters.status) {
      queryFilters.push({ field: 'status', operator: '==', value: filters.status });
    }
    if (filters.channel) {
      queryFilters.push({ field: 'channel', operator: '==', value: filters.channel });
    }

    let cursorDoc: FirebaseFirestore.DocumentSnapshot | undefined;
    if (filters.cursor) {
      const snap = await db.collection(COLLECTION).doc(filters.cursor).get();
      if (snap.exists) cursorDoc = snap;
    }

    const result = await paginateQuery<Campaign>(
      COLLECTION,
      { limit: filters.limit, cursor: cursorDoc },
      queryFilters,
    );

    return {
      data: result.data,
      hasMore: result.hasMore,
      nextCursor: result.lastDoc?.id ?? null,
    };
  }

  // ── 캠페인 단건 조회 + ROI 계산 (7.2) ──────────────
  async getCampaign(userId: string, campaignId: string): Promise<Campaign & { roi: number }> {
    logger.debug(`getCampaign: ${campaignId}`);
    const doc = await db.collection(COLLECTION).doc(campaignId).get();
    if (!doc.exists) throw new Error('NOT_FOUND');

    const campaign = { id: doc.id, ...doc.data() } as Campaign;
    if (campaign.userId !== userId) throw new Error('FORBIDDEN');

    const roi = this.calculateROI(campaign as unknown as { metrics: CampaignMetrics });
    return { ...campaign, roi };
  }

  // ── 캠페인 수정 (7.1) ───────────────────────────────
  async updateCampaign(
    userId: string,
    campaignId: string,
    data: CampaignUpdate,
  ): Promise<Campaign & { roi: number }> {
    logger.debug(`updateCampaign: ${campaignId}`);
    const doc = await db.collection(COLLECTION).doc(campaignId).get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    if (doc.data()?.userId !== userId) throw new Error('FORBIDDEN');

    await db
      .collection(COLLECTION)
      .doc(campaignId)
      .update({ ...data, updatedAt: FieldValue.serverTimestamp() });

    return this.getCampaign(userId, campaignId);
  }

  // ── 캠페인 삭제 (7.1) ───────────────────────────────
  async deleteCampaign(userId: string, campaignId: string): Promise<void> {
    logger.debug(`deleteCampaign: ${campaignId}`);
    const doc = await db.collection(COLLECTION).doc(campaignId).get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    if (doc.data()?.userId !== userId) throw new Error('FORBIDDEN');

    await db.collection(COLLECTION).doc(campaignId).delete();
  }

  // ── ROI 계산 (7.2) ──────────────────────────────────
  private calculateROI(campaign: { metrics: CampaignMetrics }): number {
    const { spend, revenue } = campaign.metrics;
    if (spend === 0) return 0;
    return Math.round(((revenue - spend) / spend) * 100 * 100) / 100;
  }

  // ── AI 광고 문구 생성 (7.3) ─────────────────────────
  async generateAICopy(userId: string, data: AICopyInput) {
    logger.debug(`generateAICopy: userId=${userId}, product=${data.product}`);
    return aiService.generateMarketingCopy(data.product, data.targetAudience, data.channels);
  }

  // ── AI 타겟 오디언스 추천 (7.3) ─────────────────────
  async recommendTargetAudience(userId: string, campaignId: string) {
    logger.debug(`recommendTargetAudience: ${campaignId}`);
    const campaign = await this.getCampaign(userId, campaignId);
    return aiService.generateMarketingCopy(
      `캠페인: ${campaign.title}`,
      '추천 타겟 오디언스 분석',
      [campaign.type ?? 'general'],
    );
  }
}

export const marketingService = new MarketingService();
