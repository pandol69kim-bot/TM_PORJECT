import apiClient from '@/lib/axios';

export interface Campaign {
  id: string;
  userId: string;
  title: string;
  channel: 'email' | 'sms' | 'sns' | 'search_ad' | 'display';
  status: 'draft' | 'active' | 'paused' | 'completed' | 'cancelled';
  budget?: number;
  targetAudience?: string;
  startDate?: string;
  endDate?: string;
  content?: string;
  tags: string[];
  metrics: {
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
    revenue: number;
    roi?: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CampaignFilters {
  status?: string;
  channel?: string;
  cursor?: string;
  limit?: number;
}

interface PaginatedResponse<T> {
  data: T[];
  hasMore: boolean;
  nextCursor: string | null;
}

export interface AICopy {
  channel: string;
  content: string;
  hashtags?: string[];
}

export interface AICopyResult {
  copies: AICopy[];
  rawContent: string;
}

export interface AudienceRecommendation {
  audience: string;
  reasoning: string;
  rawContent: string;
}

export const marketingAPI = {
  getCampaigns: async (params?: CampaignFilters): Promise<PaginatedResponse<Campaign>> => {
    const res = await apiClient.get<{ data: PaginatedResponse<Campaign> }>('/marketing/campaigns', { params });
    return res.data.data;
  },

  getCampaign: async (id: string): Promise<Campaign> => {
    const res = await apiClient.get<{ data: Campaign }>(`/marketing/campaigns/${id}`);
    return res.data.data;
  },

  createCampaign: async (data: {
    title: string;
    channel: Campaign['channel'];
    budget?: number;
    targetAudience?: string;
    startDate?: string;
    endDate?: string;
    content?: string;
    tags?: string[];
  }): Promise<Campaign> => {
    const res = await apiClient.post<{ data: Campaign }>('/marketing/campaigns', data);
    return res.data.data;
  },

  updateCampaign: async (id: string, data: Partial<Campaign>): Promise<Campaign> => {
    const res = await apiClient.put<{ data: Campaign }>(`/marketing/campaigns/${id}`, data);
    return res.data.data;
  },

  deleteCampaign: async (id: string): Promise<void> => {
    await apiClient.delete(`/marketing/campaigns/${id}`);
  },

  generateAICopy: async (data: {
    product: string;
    targetAudience: string;
    channels: string[];
  }): Promise<AICopyResult> => {
    const res = await apiClient.post<{ data: AICopyResult }>('/marketing/ai/copy', data, { timeout: 60000 });
    return res.data.data;
  },

  recommendAudience: async (id: string): Promise<AudienceRecommendation> => {
    const res = await apiClient.get<{ data: AudienceRecommendation }>(`/marketing/campaigns/${id}/audience-recommend`, { timeout: 60000 });
    return res.data.data;
  },
};
