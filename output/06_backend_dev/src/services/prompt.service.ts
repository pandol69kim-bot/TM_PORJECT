import { db, FieldValue } from '../config/firebase';
import { logger } from '../utils/logger';
import type { PromptInput, PromptUpdate, PromptFilters } from '../models/prompt.schema';

export interface Prompt {
  id: string;
  userId: string;
  agentId: string;
  name: string;
  content: string;
  isActive: boolean;
  createdAt: FirebaseFirestore.Timestamp;
  updatedAt: FirebaseFirestore.Timestamp;
}

const COL = 'prompts';

export class PromptService {

  // ── 생성 ──────────────────────────────────────────
  async createPrompt(userId: string, data: PromptInput): Promise<Prompt & { id: string }> {
    logger.debug(`createPrompt: userId=${userId}, agentId=${data.agentId}`);
    const ref = await db.collection(COL).add({
      userId,
      ...data,
      isActive: false,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    const doc = await ref.get();
    return { id: doc.id, ...(doc.data() as Omit<Prompt, 'id'>) };
  }

  // ── 목록 조회 ─────────────────────────────────────
  async getPrompts(userId: string, filters: PromptFilters): Promise<(Prompt & { id: string })[]> {
    let query: FirebaseFirestore.Query = db.collection(COL).where('userId', '==', userId);
    if (filters.agentId) query = query.where('agentId', '==', filters.agentId);

    const snap = await query.get();
    return snap.docs.map((doc) => ({ id: doc.id, ...(doc.data() as Omit<Prompt, 'id'>) }));
  }

  // ── 단건 조회 ─────────────────────────────────────
  async getPrompt(userId: string, promptId: string): Promise<Prompt & { id: string }> {
    const doc = await db.collection(COL).doc(promptId).get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    const data = doc.data() as Omit<Prompt, 'id'>;
    if (data.userId !== userId) throw new Error('FORBIDDEN');
    return { id: doc.id, ...data };
  }

  // ── 수정 ──────────────────────────────────────────
  async updatePrompt(userId: string, promptId: string, data: PromptUpdate): Promise<Prompt & { id: string }> {
    await this.getPrompt(userId, promptId); // 권한 검증
    await db.collection(COL).doc(promptId).update({
      ...data,
      updatedAt: FieldValue.serverTimestamp(),
    });
    return this.getPrompt(userId, promptId);
  }

  // ── 삭제 ──────────────────────────────────────────
  async deletePrompt(userId: string, promptId: string): Promise<void> {
    await this.getPrompt(userId, promptId); // 권한 검증
    await db.collection(COL).doc(promptId).delete();
  }

  // ── 활성 프롬프트 설정 ─────────────────────────────
  // 동일 agentId 내 기존 활성 프롬프트를 해제하고 지정 프롬프트를 활성화
  async activatePrompt(userId: string, promptId: string): Promise<Prompt & { id: string }> {
    const target = await this.getPrompt(userId, promptId);

    // 동일 에이전트의 기존 활성 프롬프트 일괄 해제
    const existing = await db.collection(COL)
      .where('userId', '==', userId)
      .where('agentId', '==', target.agentId)
      .where('isActive', '==', true)
      .get();

    const batch = db.batch();
    existing.docs.forEach((doc) => {
      batch.update(doc.ref, { isActive: false, updatedAt: FieldValue.serverTimestamp() });
    });
    batch.update(db.collection(COL).doc(promptId), {
      isActive: true,
      updatedAt: FieldValue.serverTimestamp(),
    });
    await batch.commit();

    return this.getPrompt(userId, promptId);
  }
}

export const promptService = new PromptService();
