import { useState, useEffect, useCallback } from 'react';
import { marketingAPI, Campaign, CampaignFilters } from '@/lib/api/marketing';

export function useCampaigns(filters?: CampaignFilters) {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const fetchCampaigns = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await marketingAPI.getCampaigns(filters);
      setCampaigns(res.data);
      setHasMore(res.hasMore);
    } catch (e) {
      setError(e instanceof Error ? e.message : '캠페인 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters?.status, filters?.channel]);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  const createCampaign = async (data: Parameters<typeof marketingAPI.createCampaign>[0]) => {
    const campaign = await marketingAPI.createCampaign(data);
    setCampaigns((prev) => [campaign, ...prev]);
    return campaign;
  };

  const updateCampaign = async (id: string, data: Partial<Campaign>) => {
    const updated = await marketingAPI.updateCampaign(id, data);
    setCampaigns((prev) => prev.map((c) => (c.id === id ? updated : c)));
    return updated;
  };

  const deleteCampaign = async (id: string) => {
    await marketingAPI.deleteCampaign(id);
    setCampaigns((prev) => prev.filter((c) => c.id !== id));
  };

  return {
    campaigns,
    loading,
    error,
    hasMore,
    refetch: fetchCampaigns,
    createCampaign,
    updateCampaign,
    deleteCampaign,
  };
}
