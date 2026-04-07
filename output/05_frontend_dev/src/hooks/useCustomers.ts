import { useState, useEffect, useCallback } from 'react';
import { crmAPI, Customer, CustomerFilters } from '@/lib/api/crm';

export function useCustomers(filters?: CustomerFilters) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await crmAPI.getCustomers(filters);
      setCustomers(res.data);
      setHasMore(res.hasMore);
      setNextCursor(res.nextCursor);
    } catch (e) {
      setError(e instanceof Error ? e.message : '고객 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters?.segment, filters?.search]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const createCustomer = async (data: Parameters<typeof crmAPI.createCustomer>[0]) => {
    const customer = await crmAPI.createCustomer(data);
    setCustomers((prev) => [customer, ...prev]);
    return customer;
  };

  const updateCustomer = async (id: string, data: Partial<Customer>) => {
    const updated = await crmAPI.updateCustomer(id, data);
    setCustomers((prev) => prev.map((c) => (c.id === id ? updated : c)));
    return updated;
  };

  const deleteCustomer = async (id: string) => {
    await crmAPI.deleteCustomer(id);
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  return {
    customers,
    loading,
    error,
    hasMore,
    nextCursor,
    refetch: fetchCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
  };
}
