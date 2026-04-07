import { db, FieldValue } from '../config/firebase';
import { aiService } from './ai.service';
import { paginateQuery } from '../utils/firestore';
import { logger } from '../utils/logger';
import type { ShortsGenerateInput, ShortsSaveInput, ShortsUpdateInput } from '../models/shorts.schema';

const COLLECTION = 'shorts';

export class ShortsService {
  // ── AI 콘텐츠 생성 (저장 없이 반환) ────────────────
  async generateContent(userId: string, data: ShortsGenerateInput) {
    logger.debug(`generateShortsContent: userId=${userId}, topic=${data.topic}`);
    return aiService.generateShortsContent(
      data.topic,
      data.targetAudience,
      data.duration,
      data.style,
    );
  }

  // ── 쇼츠 저장 ───────────────────────────────────────
  async saveShorts(userId: string, data: ShortsSaveInput) {
    logger.debug(`saveShorts: userId=${userId}`);
    const docRef = await db.collection(COLLECTION).add({
      userId,
      ...data,
      status: 'saved',
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    const snap = await docRef.get();
    return { id: snap.id, ...snap.data() };
  }

  // ── 목록 조회 ────────────────────────────────────────
  async getShortsList(userId: string) {
    logger.debug(`getShortsList: userId=${userId}`);
    const queryFilters = [{ field: 'userId', operator: '==' as const, value: userId }];
    const result = await paginateQuery<Record<string, unknown>>(
      COLLECTION,
      { limit: 50 },
      queryFilters,
    );
    return result.data;
  }

  // ── 단건 조회 ────────────────────────────────────────
  async getShortsItem(userId: string, id: string) {
    logger.debug(`getShortsItem: ${id}`);
    const doc = await db.collection(COLLECTION).doc(id).get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    const data = doc.data()!;
    if (data['userId'] !== userId) throw new Error('FORBIDDEN');
    return { id: doc.id, ...data };
  }

  // ── 수정 ─────────────────────────────────────────────
  async updateShorts(userId: string, id: string, data: ShortsUpdateInput) {
    logger.debug(`updateShorts: ${id}`);
    const doc = await db.collection(COLLECTION).doc(id).get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    if (doc.data()?.['userId'] !== userId) throw new Error('FORBIDDEN');

    await db
      .collection(COLLECTION)
      .doc(id)
      .update({ ...data, updatedAt: FieldValue.serverTimestamp() });

    return this.getShortsItem(userId, id);
  }

  // ── 삭제 ─────────────────────────────────────────────
  async deleteShorts(userId: string, id: string) {
    logger.debug(`deleteShorts: ${id}`);
    const doc = await db.collection(COLLECTION).doc(id).get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    if (doc.data()?.['userId'] !== userId) throw new Error('FORBIDDEN');

    await db.collection(COLLECTION).doc(id).delete();
  }
}

export const shortsService = new ShortsService();
