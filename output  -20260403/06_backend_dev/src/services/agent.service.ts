import { db, FieldValue } from '../config/firebase';
import { logger } from '../utils/logger';
import type { AgentInput, AgentUpdate } from '../models/agent.schema';

export interface Agent {
  id: string;
  userId: string | null;  // null = 기본 에이전트
  name: string;
  description: string;
  isBuiltin: boolean;
  createdAt: string;
}

// 시스템 기본 에이전트 (Firestore에 저장하지 않음)
const BUILTIN_AGENTS: Agent[] = [
  { id: 'orchestrator',      userId: null, name: '오케스트레이터',  description: '전체 에이전트 흐름을 조율하는 마스터 에이전트', isBuiltin: true, createdAt: '' },
  { id: 'business-analyst',  userId: null, name: '비즈니스 분석가', description: '시장 분석·경쟁사 분석·재무 예측 담당',           isBuiltin: true, createdAt: '' },
  { id: 'crm-agent',         userId: null, name: 'CRM 에이전트',    description: '고객 분석·이탈 위험·업셀링 기회 탐지',          isBuiltin: true, createdAt: '' },
  { id: 'marketing-agent',   userId: null, name: '마케팅 에이전트', description: '광고 문구 생성·캠페인 타겟 추천',               isBuiltin: true, createdAt: '' },
  { id: 'shorts-agent',      userId: null, name: '쇼츠 에이전트',   description: '유튜브 쇼츠 스크립트·장면 구성 생성',           isBuiltin: true, createdAt: '' },
  { id: 'operations-agent',  userId: null, name: '운영 에이전트',   description: '업무 우선순위·재고 재주문 시점 추천',            isBuiltin: true, createdAt: '' },
];

const COL = 'agents';

export class AgentService {

  // ── 목록: 기본 에이전트 + 사용자 추가 에이전트 ──────
  async getAgents(userId: string): Promise<Agent[]> {
    const snap = await db.collection(COL).where('userId', '==', userId).get();
    const custom: Agent[] = snap.docs.map((doc) => ({
      ...(doc.data() as Omit<Agent, 'id'>),
      id: doc.id,
    }));
    return [...BUILTIN_AGENTS, ...custom];
  }

  // ── 생성 ──────────────────────────────────────────
  async createAgent(userId: string, data: AgentInput): Promise<Agent> {
    logger.debug(`createAgent: userId=${userId}, name=${data.name}`);

    // 이름 중복 방지 (사용자 커스텀 에이전트 내)
    const dup = await db.collection(COL)
      .where('userId', '==', userId)
      .where('name', '==', data.name)
      .get();
    if (!dup.empty) throw new Error('AGENT_NAME_EXISTS');

    const ref = await db.collection(COL).add({
      userId,
      ...data,
      isBuiltin: false,
      createdAt: FieldValue.serverTimestamp(),
    });
    const doc = await ref.get();
    const docData = doc.data() as Omit<Agent, 'id'>;
    return { id: doc.id, ...docData, createdAt: new Date().toISOString() };
  }

  // ── 단건 ──────────────────────────────────────────
  async getAgent(userId: string, agentId: string): Promise<Agent> {
    const builtin = BUILTIN_AGENTS.find((a) => a.id === agentId);
    if (builtin) return builtin;

    const doc = await db.collection(COL).doc(agentId).get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    const data = doc.data() as Omit<Agent, 'id'>;
    if (data.userId !== userId) throw new Error('FORBIDDEN');
    return { id: doc.id, ...data };
  }

  // ── 수정 (기본 에이전트는 수정 불가) ─────────────
  async updateAgent(userId: string, agentId: string, data: AgentUpdate): Promise<Agent> {
    if (BUILTIN_AGENTS.some((a) => a.id === agentId)) throw new Error('BUILTIN_READONLY');
    await this.getAgent(userId, agentId); // 권한 검증
    await db.collection(COL).doc(agentId).update({ ...data });
    return this.getAgent(userId, agentId);
  }

  // ── 삭제 (기본 에이전트는 삭제 불가) ─────────────
  async deleteAgent(userId: string, agentId: string): Promise<void> {
    if (BUILTIN_AGENTS.some((a) => a.id === agentId)) throw new Error('BUILTIN_READONLY');
    await this.getAgent(userId, agentId); // 권한 검증
    await db.collection(COL).doc(agentId).delete();
  }
}

export const agentService = new AgentService();
