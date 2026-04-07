import { db, FieldValue } from '../config/firebase';
import { aiService } from './ai.service';
import { logger } from '../utils/logger';
import { paginateQuery } from '../utils/firestore';
import type { CustomerInput, CustomerUpdate, CustomerFilters, PaginationInput } from '../models/customer.schema';
import type { Customer } from '../types/models';

export class CRMService {

  // ── 고객 생성 ─────────────────────────────────────
  async createCustomer(userId: string, data: CustomerInput): Promise<Customer & { id: string }> {
    logger.debug(`createCustomer: userId=${userId}, email=${data.email}`);

    // 동일 userId 내 이메일 중복 체크
    const existing = await db.collection('customers')
      .where('userId', '==', userId)
      .where('email', '==', data.email)
      .get();
    if (!existing.empty) throw new Error('EMAIL_ALREADY_EXISTS');

    const ref = await db.collection('customers').add({
      userId,
      ...data,
      purchaseHistory: [],
      communicationHistory: [],
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    const doc = await ref.get();
    const { id: _id2, ...docData } = doc.data() as Customer;
    return { id: doc.id, ...docData };
  }

  // ── 단일 조회 ─────────────────────────────────────
  async getCustomer(userId: string, customerId: string): Promise<Customer & { id: string }> {
    const doc = await db.collection('customers').doc(customerId).get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    const { id: _id, ...data } = doc.data() as Customer;
    if (data.userId !== userId) throw new Error('FORBIDDEN');
    return { id: doc.id, ...data };
  }

  // ── 목록 조회 (검색 + 필터 + 페이지네이션) ────────
  async getCustomers(userId: string, filters: CustomerFilters) {
    const { segment, search, limit = 20 } = filters;

    // paginateQuery 사용: 인메모리 정렬으로 복합 인덱스 불필요
    const queryFilters: { field: string; operator: '==' | '<' | '>' | '<=' | '>='; value: unknown }[] = [
      { field: 'userId', operator: '==', value: userId },
    ];
    if (segment) {
      queryFilters.push({ field: 'segment', operator: '==', value: segment });
    }

    const result = await paginateQuery<Customer & { id: string }>(
      'customers',
      { limit },
      queryFilters,
    );

    let customers = result.data;

    // Firestore 전문 검색 미지원 — 클라이언트 필터링
    if (search) {
      const term = search.toLowerCase();
      customers = customers.filter((c) =>
        c.name.toLowerCase().includes(term) ||
        c.email.toLowerCase().includes(term) ||
        (c.company ?? '').toLowerCase().includes(term),
      );
    }

    return {
      data: customers,
      hasMore: result.hasMore,
      nextCursor: null,
    };
  }

  // ── 수정 ──────────────────────────────────────────
  async updateCustomer(userId: string, customerId: string, data: CustomerUpdate): Promise<void> {
    await this.getCustomer(userId, customerId); // 권한 검증
    await db.collection('customers').doc(customerId).update({
      ...data,
      updatedAt: FieldValue.serverTimestamp(),
    });
  }

  // ── 삭제 ──────────────────────────────────────────
  async deleteCustomer(userId: string, customerId: string): Promise<void> {
    await this.getCustomer(userId, customerId); // 권한 검증
    await db.collection('customers').doc(customerId).delete();
  }

  // ── AI 기반 고객 분석 ─────────────────────────────
  async analyzeCustomer(userId: string, customerId: string) {
    const customer = await this.getCustomer(userId, customerId);
    logger.debug(`analyzeCustomer: customerId=${customerId}`);

    const customerData = {
      customerId: customer.id,
      name: customer.name,
      segment: customer.segment,
      purchaseCount: customer.purchaseHistory?.length ?? 0,
      totalSpent: customer.purchaseHistory?.reduce((sum, p) => sum + p.amount, 0) ?? 0,
      lastPurchaseDate: customer.purchaseHistory?.slice(-1)[0]?.date?.toDate().toISOString() ?? '',
    };

    const [churnRisk, upsellOpportunity] = await Promise.all([
      aiService.predictChurnRisk(customerData),
      aiService.analyzeUpsellOpportunity(customerData),
    ]);

    // 분석 결과 고객 데이터에 업데이트
    await db.collection('customers').doc(customerId).update({
      churnRisk: churnRisk.riskScore,
      upsellScore: upsellOpportunity.conversionProbability * 100,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return { churnRisk, upsellOpportunity };
  }
}

export const crmService = new CRMService();
