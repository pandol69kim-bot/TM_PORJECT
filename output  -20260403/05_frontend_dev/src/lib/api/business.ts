import apiClient from '@/lib/axios';

export interface DashboardData {
  customers: { total: number; bySegment: Record<string, number> };
  campaigns: { total: number; byStatus: Record<string, number> };
  tasks: { total: number; byStatus: Record<string, number> };
  recentInsights: { id: string; title: string; industry: string; analyzedAt: string }[];
}

export interface MarketAnalysis {
  id: string;
  title: string;
  industry: string;
  targetMarket: string;
  summary: string;
  marketSize: string;
  growthRate: string;
  trends: string[];
  opportunities: string[];
  threats: string[];
  createdAt: string;
}

export interface CompetitorAnalysis {
  id: string;
  myBusiness: string;
  competitors: string[];
  swot: { strengths: string[]; weaknesses: string[]; opportunities: string[]; threats: string[] };
  competitorSummaries?: { name: string; strengths: string[]; weaknesses: string[] }[];
  recommendations: string[];
  createdAt: string;
}

export interface FinancialForecast {
  id: string;
  revenue?: number[];
  costs?: number[];
  periods?: string[];
  projectedRevenue: number[];
  projectedCosts: number[];
  breakEvenPoint: string;
  insights: string[];
  createdAt: string;
}

export const businessAPI = {
  getDashboard: async (): Promise<DashboardData> => {
    const res = await apiClient.get<{ data: DashboardData }>('/business/dashboard');
    return res.data.data;
  },

  getMarketAnalyses: async (): Promise<{ data: MarketAnalysis[] }> => {
    const res = await apiClient.get<{ data: { data: MarketAnalysis[] } }>('/business/market-analysis');
    return res.data.data;
  },

  getMarketAnalysis: async (id: string): Promise<MarketAnalysis> => {
    const res = await apiClient.get<{ data: MarketAnalysis }>(`/business/market-analysis/${id}`);
    return res.data.data;
  },

  createMarketAnalysis: async (data: {
    title: string;
    industry: string;
    targetMarket: string;
  }): Promise<MarketAnalysis> => {
    const res = await apiClient.post<{ data: MarketAnalysis }>('/business/market-analysis', data, { timeout: 60000 });
    return res.data.data;
  },

  getCompetitorAnalyses: async (): Promise<{ data: CompetitorAnalysis[] }> => {
    const res = await apiClient.get<{ data: { data: CompetitorAnalysis[] } }>('/business/competitor-analysis');
    return res.data.data;
  },

  getCompetitorAnalysis: async (id: string): Promise<CompetitorAnalysis> => {
    const res = await apiClient.get<{ data: CompetitorAnalysis }>(`/business/competitor-analysis/${id}`);
    return res.data.data;
  },

  createCompetitorAnalysis: async (data: {
    myBusiness: string;
    competitors: string[];
  }): Promise<CompetitorAnalysis> => {
    const res = await apiClient.post<{ data: CompetitorAnalysis }>('/business/competitor-analysis', data, { timeout: 60000 });
    return res.data.data;
  },

  getFinancialForecasts: async (): Promise<{ data: FinancialForecast[] }> => {
    const res = await apiClient.get<{ data: { data: FinancialForecast[] } }>('/business/financial-forecast');
    return res.data.data;
  },

  getFinancialForecast: async (id: string): Promise<FinancialForecast> => {
    const res = await apiClient.get<{ data: FinancialForecast }>(`/business/financial-forecast/${id}`);
    return res.data.data;
  },

  createFinancialForecast: async (data: {
    revenue: number[];
    costs: number[];
    periods: string[];
  }): Promise<FinancialForecast> => {
    const res = await apiClient.post<{ data: FinancialForecast }>('/business/financial-forecast', data, { timeout: 60000 });
    return res.data.data;
  },
};
