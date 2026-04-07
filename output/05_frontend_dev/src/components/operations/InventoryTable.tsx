'use client';

import { useState } from 'react';
import { useInventory } from '@/hooks/useInventory';
import { operationsAPI, InventoryItem, ReorderSuggestion } from '@/lib/api/operations';
import { Button } from '@/components/ui/Button';
import { AddInventoryModal } from './AddInventoryModal';

interface ReorderMap {
  [itemId: string]: ReorderSuggestion;
}

function stockStatus(item: InventoryItem): { label: string; color: string } {
  const reorderPoint = item.averageDailyUsage * (item.leadTimeDays + item.safetyStockDays);
  if (item.quantity <= 0) return { label: '재고 없음', color: 'bg-red-100 text-red-700' };
  if (item.quantity <= reorderPoint) return { label: '재주문 필요', color: 'bg-yellow-100 text-yellow-700' };
  return { label: '정상', color: 'bg-green-100 text-green-700' };
}

export function InventoryTable() {
  const { inventory, loading, error, createItem, adjustQuantity, deleteItem } = useInventory();
  const [modalOpen, setModalOpen] = useState(false);
  const [reorderMap, setReorderMap] = useState<ReorderMap>({});
  const [reorderLoadingId, setReorderLoadingId] = useState<string | null>(null);
  const [adjustingId, setAdjustingId] = useState<string | null>(null);
  const [adjustDelta, setAdjustDelta] = useState('');

  const handleReorderSuggest = async (id: string) => {
    setReorderLoadingId(id);
    try {
      const suggestion = await operationsAPI.suggestReorderPoint(id);
      setReorderMap((prev) => ({ ...prev, [id]: suggestion }));
    } finally {
      setReorderLoadingId(null);
    }
  };

  const handleAdjust = async (id: string) => {
    const delta = parseInt(adjustDelta, 10);
    if (isNaN(delta)) return;
    await adjustQuantity(id, delta);
    setAdjustingId(null);
    setAdjustDelta('');
  };

  if (error) return <p className="text-sm text-red-600">{error}</p>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={() => setModalOpen(true)}>+ 재고 추가</Button>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">불러오는 중...</p>
      ) : inventory.length === 0 ? (
        <div className="text-center py-10 border-2 border-dashed border-gray-200 rounded-lg">
          <p className="text-sm text-gray-400 mb-3">재고 항목이 없습니다.</p>
          <Button size="sm" onClick={() => setModalOpen(true)}>첫 번째 항목 추가</Button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['제품명', 'SKU', '수량', '상태', '카테고리', '재주문 제안', '수량 조정', ''].map((h) => (
                  <th key={h} className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {inventory.map((item) => {
                const st = stockStatus(item);
                const suggestion = reorderMap[item.id];
                return (
                  <>
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-3 py-2 font-medium text-gray-800">{item.productName}</td>
                      <td className="px-3 py-2 text-gray-500">{item.sku ?? '-'}</td>
                      <td className="px-3 py-2">{item.quantity.toLocaleString()} {item.unit}</td>
                      <td className="px-3 py-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${st.color}`}>{st.label}</span>
                      </td>
                      <td className="px-3 py-2 text-gray-500">{item.category ?? '-'}</td>
                      <td className="px-3 py-2">
                        <button
                          onClick={() => handleReorderSuggest(item.id)}
                          disabled={reorderLoadingId === item.id}
                          className="text-xs text-blue-600 hover:underline disabled:opacity-50"
                        >
                          {reorderLoadingId === item.id ? '분석 중...' : 'AI 제안'}
                        </button>
                      </td>
                      <td className="px-3 py-2">
                        {adjustingId === item.id ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              value={adjustDelta}
                              onChange={(e) => setAdjustDelta(e.target.value)}
                              className="w-16 border border-gray-300 rounded px-1 py-0.5 text-xs"
                              placeholder="±수량"
                            />
                            <button onClick={() => handleAdjust(item.id)} className="text-xs text-green-600 hover:underline">확인</button>
                            <button onClick={() => setAdjustingId(null)} className="text-xs text-gray-400 hover:underline">취소</button>
                          </div>
                        ) : (
                          <button onClick={() => setAdjustingId(item.id)} className="text-xs text-gray-600 hover:underline">조정</button>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <button onClick={() => deleteItem(item.id)} className="text-xs text-red-500 hover:underline">삭제</button>
                      </td>
                    </tr>
                    {suggestion && (
                      <tr key={`${item.id}-suggestion`} className="bg-blue-50">
                        <td colSpan={8} className="px-3 py-2 text-xs text-blue-700">
                          <strong>AI 재주문 제안:</strong> 재주문 시점 {suggestion.reorderPoint}개 · 안전재고 {suggestion.safetyStock}개 · 권장 주문량 {suggestion.recommendedOrderQuantity}개 — {suggestion.reasoning}
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <AddInventoryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={async (data) => { await createItem({ ...data, unit: data.unit ?? '개', averageDailyUsage: data.averageDailyUsage ?? 0, leadTimeDays: data.leadTimeDays ?? 0, safetyStockDays: data.safetyStockDays ?? 7 }); }}
      />
    </div>
  );
}
