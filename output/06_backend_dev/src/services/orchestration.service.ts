import { db, FieldValue } from '../config/firebase';
import { logger } from '../utils/logger';
import { queryDocuments } from '../utils/firestore';
import { openai, DEFAULT_MODEL, MAX_COMPLETION_TOKENS } from '../config/openai';
import type { OrchestrationInput, OrchestrationUpdate, PipelineStep, RunInput } from '../models/orchestration.schema';

export interface OrchestrationPipeline {
  id: string;
  userId: string;
  name: string;
  description: string;
  steps: PipelineStep[];
  createdAt: string;
  updatedAt: string;
}

export interface RunLog {
  stepOrder: number;
  agentId: string;
  agentName: string;
  status: 'running' | 'completed' | 'failed';
  input: string;
  output: string;
  error?: string;
  timestamp: string;
}

export interface PipelineRun {
  id: string;
  pipelineId: string;
  userId: string;
  pipelineName: string;
  status: 'running' | 'completed' | 'failed';
  input: string;
  logs: RunLog[];
  startedAt: string;
  completedAt?: string;
}

const PIPELINES_COL = 'orchestration_pipelines';
const RUNS_COL = 'orchestration_runs';

export class OrchestrationService {

  // ── 파이프라인 목록 ──────────────────────────────────
  async getPipelines(userId: string): Promise<OrchestrationPipeline[]> {
    const results = await queryDocuments<OrchestrationPipeline>(PIPELINES_COL, [
      { field: 'userId', operator: '==', value: userId },
    ]);
    return results.sort((a, b) => {
      const toMs = (v: unknown): number => {
        if (v && typeof (v as { toMillis?: () => number }).toMillis === 'function') {
          return (v as { toMillis: () => number }).toMillis();
        }
        if (typeof v === 'string') return new Date(v).getTime();
        return 0;
      };
      return toMs(b.createdAt) - toMs(a.createdAt);
    });
  }

  // ── 파이프라인 단건 ──────────────────────────────────
  async getPipeline(userId: string, id: string): Promise<OrchestrationPipeline> {
    const doc = await db.collection(PIPELINES_COL).doc(id).get();
    if (!doc.exists) throw new Error('NOT_FOUND');
    const data = doc.data() as Omit<OrchestrationPipeline, 'id'>;
    if (data.userId !== userId) throw new Error('FORBIDDEN');
    return { id: doc.id, ...data };
  }

  // ── 파이프라인 생성 ──────────────────────────────────
  async createPipeline(userId: string, data: OrchestrationInput): Promise<OrchestrationPipeline> {
    logger.debug(`createPipeline: userId=${userId}, name=${data.name}`);
    const now = FieldValue.serverTimestamp();
    const ref = await db.collection(PIPELINES_COL).add({
      userId,
      name: data.name,
      description: data.description,
      steps: data.steps,
      createdAt: now,
      updatedAt: now,
    });
    const doc = await ref.get();
    const docData = doc.data() as Omit<OrchestrationPipeline, 'id'>;
    const ts = new Date().toISOString();
    return { id: doc.id, ...docData, createdAt: ts, updatedAt: ts };
  }

  // ── 파이프라인 수정 ──────────────────────────────────
  async updatePipeline(userId: string, id: string, data: OrchestrationUpdate): Promise<OrchestrationPipeline> {
    await this.getPipeline(userId, id); // 권한 검증
    await db.collection(PIPELINES_COL).doc(id).update({
      ...data,
      updatedAt: FieldValue.serverTimestamp(),
    });
    return this.getPipeline(userId, id);
  }

  // ── 파이프라인 삭제 ──────────────────────────────────
  async deletePipeline(userId: string, id: string): Promise<void> {
    await this.getPipeline(userId, id); // 권한 검증
    await db.collection(PIPELINES_COL).doc(id).delete();
  }

  // ── 파이프라인 실행 ──────────────────────────────────
  async runPipeline(userId: string, id: string, runInput: RunInput): Promise<PipelineRun> {
    const pipeline = await this.getPipeline(userId, id);
    logger.info(`runPipeline: pipelineId=${id}, userId=${userId}`);

    const startedAt = new Date().toISOString();
    const logs: RunLog[] = [];

    // 런 문서 생성 (running 상태)
    const runRef = await db.collection(RUNS_COL).add({
      pipelineId: id,
      userId,
      pipelineName: pipeline.name,
      status: 'running',
      input: runInput.input,
      logs: [],
      startedAt,
    });

    try {
      const sortedSteps = [...pipeline.steps].sort((a, b) => a.order - b.order);

      // 누적 컨텍스트: 사용자 최초 입력 + 이전 모든 에이전트 출력을 함께 전달
      let accumulatedContext = `[사용자 입력]\n${runInput.input}`;

      for (const step of sortedSteps) {
        const stepLog: RunLog = {
          stepOrder: step.order,
          agentId: step.agentId,
          agentName: step.agentName,
          status: 'running',
          input: accumulatedContext,
          output: '',
          timestamp: new Date().toISOString(),
        };
        logs.push(stepLog);

        // 활성 프롬프트 기반 AI 실행 (누적 컨텍스트 전달)
        const output = await this._runAgent(userId, step, accumulatedContext);
        stepLog.status = 'completed';
        stepLog.output = output;

        // 다음 에이전트를 위해 현재 출력을 컨텍스트에 추가
        accumulatedContext += `\n\n[${step.agentName} 출력]\n${output}`;
      }

      const completedAt = new Date().toISOString();
      await runRef.update({
        status: 'completed',
        logs,
        completedAt: FieldValue.serverTimestamp(),
      });

      return {
        id: runRef.id,
        pipelineId: id,
        userId,
        pipelineName: pipeline.name,
        status: 'completed',
        input: runInput.input,
        logs,
        startedAt,
        completedAt,
      };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'UNKNOWN_ERROR';
      // 마지막 running 상태 로그를 failed로 업데이트
      const lastLog = logs[logs.length - 1];
      if (lastLog && lastLog.status === 'running') {
        lastLog.status = 'failed';
        lastLog.error = errorMsg;
      }
      await runRef.update({ status: 'failed', logs });
      throw err;
    }
  }

  // ── 실행 로그 목록 ──────────────────────────────────
  async getRuns(userId: string, pipelineId: string): Promise<PipelineRun[]> {
    await this.getPipeline(userId, pipelineId); // 권한 검증
    const results = await queryDocuments<PipelineRun>(RUNS_COL, [
      { field: 'pipelineId', operator: '==', value: pipelineId },
      { field: 'userId', operator: '==', value: userId },
    ]);
    const toMs = (v: unknown): number => {
      if (v && typeof (v as { toMillis?: () => number }).toMillis === 'function') {
        return (v as { toMillis: () => number }).toMillis();
      }
      if (typeof v === 'string') return new Date(v).getTime();
      return 0;
    };
    return results
      .sort((a, b) => toMs(b.startedAt) - toMs(a.startedAt))
      .slice(0, 20);
  }

  // ── 기본 시스템 프롬프트 (활성 프롬프트 없을 때 폴백) ──
  private _defaultSystemPrompt(agentId: string, agentName: string): string {
    const defaults: Record<string, string> = {
      'orchestrator':     '당신은 AI 오케스트레이터입니다. 입력을 분석하고 핵심 작업 항목을 추출해 다음 에이전트가 활용할 수 있도록 구조화된 요약을 작성하세요.',
      'business-analyst': '당신은 비즈니스 분석가입니다. 주어진 주제에 대해 시장 동향, 기회, 위협 요인을 분석하고 비즈니스 인사이트를 제공하세요.',
      'crm-agent':        '당신은 CRM 전문가입니다. 입력된 비즈니스 정보를 바탕으로 고객 세그먼트 전략, 이탈 방지 방안, 업셀링 기회를 제안하세요.',
      'marketing-agent':  '당신은 마케팅 전문가입니다. 입력된 내용을 바탕으로 효과적인 마케팅 전략, 채널별 메시지, 캠페인 아이디어를 작성하세요.',
      'shorts-agent':     '당신은 유튜브 쇼츠 콘텐츠 전문가입니다. 입력 주제로 60초 이내의 바이럴 가능성 높은 쇼츠 스크립트와 장면 구성을 제안하세요.',
      'operations-agent': '당신은 운영 관리 전문가입니다. 입력된 내용을 바탕으로 업무 우선순위, 프로세스 개선 방안, 실행 계획을 제안하세요.',
    };
    return defaults[agentId] ?? `당신은 ${agentName}입니다. 주어진 입력을 분석하고 전문적인 관점에서 유용한 결과를 제공하세요.`;
  }

  // ── 에이전트 실행: 활성 프롬프트 조회 후 AI API 호출 ─
  private async _runAgent(userId: string, step: PipelineStep, input: string): Promise<string> {
    // 해당 에이전트의 활성 프롬프트 조회
    const promptSnap = await db.collection('prompts')
      .where('userId', '==', userId)
      .where('agentId', '==', step.agentId)
      .where('isActive', '==', true)
      .limit(1)
      .get();

    const systemPrompt = promptSnap.empty
      ? this._defaultSystemPrompt(step.agentId, step.agentName)
      : (promptSnap.docs[0].data() as { content: string }).content;

    logger.debug(`_runAgent: agentId=${step.agentId}, promptSource=${promptSnap.empty ? 'default' : 'active'}`);

    const response = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: input },
      ],
      temperature: 0.7,
      max_completion_tokens: MAX_COMPLETION_TOKENS,
    });

    return response.choices[0]?.message?.content ?? '(응답 없음)';
  }
}

export const orchestrationService = new OrchestrationService();
