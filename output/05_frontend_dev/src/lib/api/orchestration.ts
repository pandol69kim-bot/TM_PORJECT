import apiClient from '@/lib/axios';

export interface PipelineStep {
  order: number;
  agentId: string;
  agentName: string;
  promptId?: string;
}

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

export interface PipelineInput {
  name: string;
  description?: string;
  steps: PipelineStep[];
}

export const orchestrationAPI = {
  getList: async (): Promise<OrchestrationPipeline[]> => {
    const res = await apiClient.get<{ data: OrchestrationPipeline[] }>('/orchestration');
    return res.data.data;
  },

  get: async (id: string): Promise<OrchestrationPipeline> => {
    const res = await apiClient.get<{ data: OrchestrationPipeline }>(`/orchestration/${id}`);
    return res.data.data;
  },

  create: async (data: PipelineInput): Promise<OrchestrationPipeline> => {
    const res = await apiClient.post<{ data: OrchestrationPipeline }>('/orchestration', data);
    return res.data.data;
  },

  update: async (id: string, data: Partial<PipelineInput>): Promise<OrchestrationPipeline> => {
    const res = await apiClient.put<{ data: OrchestrationPipeline }>(`/orchestration/${id}`, data);
    return res.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/orchestration/${id}`);
  },

  run: async (id: string, input: string): Promise<PipelineRun> => {
    // 파이프라인은 에이전트 수만큼 AI API를 순차 호출하므로 전용 타임아웃 적용 (120초)
    const res = await apiClient.post<{ data: PipelineRun }>(`/orchestration/${id}/run`, { input }, { timeout: 120000 });
    return res.data.data;
  },

  getRuns: async (id: string): Promise<PipelineRun[]> => {
    const res = await apiClient.get<{ data: PipelineRun[] }>(`/orchestration/${id}/runs`);
    return res.data.data;
  },
};
