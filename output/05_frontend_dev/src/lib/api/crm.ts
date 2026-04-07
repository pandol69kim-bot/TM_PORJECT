import apiClient from '@/lib/axios';

export interface Customer {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  segment: 'vip' | 'regular' | 'new' | 'at_risk';
  churnRisk?: string;
  upsellOpportunity?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerFilters {
  segment?: string;
  search?: string;
  cursor?: string;
  limit?: number;
}

interface PaginatedResponse<T> {
  data: T[];
  hasMore: boolean;
  nextCursor: string | null;
}

export interface CustomerAnalysis {
  churnRisk: {
    riskScore: number;
    riskLevel: 'low' | 'medium' | 'high';
    keyFactors: string[];
    recommendations: string[];
  };
  upsellOpportunity: {
    recommendedProducts: string[];
    conversionProbability: number;
    reasoning: string;
  };
}

export const crmAPI = {
  getCustomers: async (params?: CustomerFilters): Promise<PaginatedResponse<Customer>> => {
    const res = await apiClient.get<{ data: PaginatedResponse<Customer> }>('/crm', { params });
    return res.data.data;
  },

  getCustomer: async (id: string): Promise<Customer> => {
    const res = await apiClient.get<{ data: Customer }>(`/crm/${id}`);
    return res.data.data;
  },

  createCustomer: async (data: {
    name: string;
    email: string;
    phone?: string;
    company?: string;
    segment: Customer['segment'];
  }): Promise<Customer> => {
    const res = await apiClient.post<{ data: Customer }>('/crm', data);
    return res.data.data;
  },

  updateCustomer: async (id: string, data: Partial<Customer>): Promise<Customer> => {
    const res = await apiClient.put<{ data: Customer }>(`/crm/${id}`, data);
    return res.data.data;
  },

  deleteCustomer: async (id: string): Promise<void> => {
    await apiClient.delete(`/crm/${id}`);
  },

  analyzeCustomer: async (id: string): Promise<CustomerAnalysis> => {
    const res = await apiClient.post<{ data: CustomerAnalysis }>(`/crm/${id}/analyze`);
    return res.data.data;
  },
};
