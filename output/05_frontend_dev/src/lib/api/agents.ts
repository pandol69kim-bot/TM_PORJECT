import apiClient from '@/lib/axios';

export interface Agent {
  id: string;
  userId: string | null;
  name: string;
  description: string;
  isBuiltin: boolean;
  createdAt: string;
}

export interface AgentInput {
  name: string;
  description: string;
}

export const agentsAPI = {
  getList: async (): Promise<Agent[]> => {
    const res = await apiClient.get<{ data: Agent[] }>('/agents');
    return res.data.data;
  },

  create: async (data: AgentInput): Promise<Agent> => {
    const res = await apiClient.post<{ data: Agent }>('/agents', data);
    return res.data.data;
  },

  update: async (id: string, data: Partial<AgentInput>): Promise<Agent> => {
    const res = await apiClient.put<{ data: Agent }>(`/agents/${id}`, data);
    return res.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/agents/${id}`);
  },
};
