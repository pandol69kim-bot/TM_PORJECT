import apiClient from '@/lib/axios';

export interface ShortsScene {
  order: number;
  duration: number;
  narration: string;
  visualNote: string;
}

export interface ShortsContent {
  id: string;
  userId: string;
  topic: string;
  targetAudience: string;
  duration: 15 | 30 | 60;
  style: 'informative' | 'entertaining' | 'promotional';
  title: string;
  script: string;
  scenes: ShortsScene[];
  hashtags: string[];
  thumbnailText: string;
  callToAction: string;
  status: 'draft' | 'saved';
  createdAt: string;
  updatedAt: string;
}

export interface ShortsGenerateResult {
  title: string;
  script: string;
  scenes: ShortsScene[];
  hashtags: string[];
  thumbnailText: string;
  callToAction: string;
  rawContent: string;
}

export interface ShortsGenerateParams {
  topic: string;
  targetAudience: string;
  duration: 15 | 30 | 60;
  style: 'informative' | 'entertaining' | 'promotional';
}

export const shortsAPI = {
  generate: async (params: ShortsGenerateParams): Promise<ShortsGenerateResult> => {
    const res = await apiClient.post<{ data: ShortsGenerateResult }>(
      '/shorts/generate',
      params,
      { timeout: 90000 },
    );
    return res.data.data;
  },

  save: async (data: Omit<ShortsContent, 'id' | 'userId' | 'status' | 'createdAt' | 'updatedAt'>): Promise<ShortsContent> => {
    const res = await apiClient.post<{ data: ShortsContent }>('/shorts', data);
    return res.data.data;
  },

  getList: async (): Promise<ShortsContent[]> => {
    const res = await apiClient.get<{ data: ShortsContent[] }>('/shorts');
    return res.data.data;
  },

  getItem: async (id: string): Promise<ShortsContent> => {
    const res = await apiClient.get<{ data: ShortsContent }>(`/shorts/${id}`);
    return res.data.data;
  },

  update: async (id: string, data: Partial<Pick<ShortsContent, 'title' | 'script' | 'scenes' | 'hashtags' | 'thumbnailText' | 'callToAction'>>): Promise<ShortsContent> => {
    const res = await apiClient.put<{ data: ShortsContent }>(`/shorts/${id}`, data);
    return res.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/shorts/${id}`);
  },
};
