import apiClient from '@/lib/axios';

export type AgentId = string;

export interface Prompt {
  id: string;
  userId: string;
  agentId: AgentId;
  name: string;
  content: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PromptInput {
  agentId: AgentId;
  name: string;
  content: string;
}

export interface PromptUpdate {
  name?: string;
  content?: string;
}

export const promptsAPI = {
  getList: async (agentId?: AgentId): Promise<Prompt[]> => {
    const params = agentId ? { agentId } : {};
    const res = await apiClient.get<{ data: Prompt[] }>('/prompts', { params });
    return res.data.data;
  },

  getItem: async (id: string): Promise<Prompt> => {
    const res = await apiClient.get<{ data: Prompt }>(`/prompts/${id}`);
    return res.data.data;
  },

  create: async (data: PromptInput): Promise<Prompt> => {
    const res = await apiClient.post<{ data: Prompt }>('/prompts', data);
    return res.data.data;
  },

  update: async (id: string, data: PromptUpdate): Promise<Prompt> => {
    const res = await apiClient.put<{ data: Prompt }>(`/prompts/${id}`, data);
    return res.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/prompts/${id}`);
  },

  activate: async (id: string): Promise<Prompt> => {
    const res = await apiClient.post<{ data: Prompt }>(`/prompts/${id}/activate`);
    return res.data.data;
  },
};
