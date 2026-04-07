import { useState, useEffect, useCallback } from 'react';
import { operationsAPI, InventoryItem } from '@/lib/api/operations';

export function useInventory() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await operationsAPI.getInventory();
      setInventory(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : '재고를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const createItem = async (data: Parameters<typeof operationsAPI.createInventoryItem>[0]) => {
    const item = await operationsAPI.createInventoryItem(data);
    setInventory((prev) => [item, ...prev]);
    return item;
  };

  const updateItem = async (id: string, data: Partial<InventoryItem>) => {
    const updated = await operationsAPI.updateInventoryItem(id, data);
    setInventory((prev) => prev.map((i) => (i.id === id ? updated : i)));
    return updated;
  };

  const adjustQuantity = async (id: string, quantity: number) => {
    const updated = await operationsAPI.adjustQuantity(id, quantity);
    setInventory((prev) => prev.map((i) => (i.id === id ? updated : i)));
    return updated;
  };

  const deleteItem = async (id: string) => {
    await operationsAPI.deleteInventoryItem(id);
    setInventory((prev) => prev.filter((i) => i.id !== id));
  };

  return { inventory, loading, error, refetch: fetchInventory, createItem, updateItem, adjustQuantity, deleteItem };
}
