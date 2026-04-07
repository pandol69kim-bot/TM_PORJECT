import { useState, useEffect, useCallback } from 'react';
import { shortsAPI, ShortsContent } from '@/lib/api/shorts';

export function useShortsList() {
  const [items, setItems] = useState<ShortsContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await shortsAPI.getList();
      setItems(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : '목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchList(); }, [fetchList]);

  const deleteItem = async (id: string) => {
    await shortsAPI.delete(id);
    setItems((prev) => prev.filter((s) => s.id !== id));
  };

  return { items, loading, error, refetch: fetchList, deleteItem };
}
