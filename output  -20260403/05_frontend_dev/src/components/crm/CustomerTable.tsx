'use client';

import { useState } from 'react';
import { Customer, crmAPI, CustomerAnalysis } from '@/lib/api/crm';
import { Button } from '@/components/ui/Button';
import { ChurnRiskIndicator } from './ChurnRiskIndicator';

const segmentLabel: Record<string, { label: string; color: string }> = {
  vip: { label: 'VIP', color: 'bg-purple-100 text-purple-700' },
  regular: { label: '일반', color: 'bg-blue-100 text-blue-700' },
  new: { label: '신규', color: 'bg-green-100 text-green-700' },
  at_risk: { label: '이탈 위험', color: 'bg-red-100 text-red-700' },
};

interface CustomerTableProps {
  customers: Customer[];
  loading: boolean;
  onDelete: (id: string) => Promise<void>;
  onEdit: (customer: Customer) => void;
  onAddClick: () => void;
}

export function CustomerTable({ customers, loading, onDelete, onEdit, onAddClick }: CustomerTableProps) {
  const [analysisMap, setAnalysisMap] = useState<Record<string, CustomerAnalysis>>({});
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleAnalyze = async (id: string) => {
    setAnalyzingId(id);
    try {
      const result = await crmAPI.analyzeCustomer(id);
      setAnalysisMap((prev) => ({ ...prev, [id]: result }));
      setExpandedId(id);
    } finally {
      setAnalyzingId(null);
    }
  };

  if (loading) return <p className="text-sm text-gray-400">불러오는 중...</p>;

  if (customers.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-lg">
        <p className="text-sm text-gray-400 mb-3">등록된 고객이 없습니다.</p>
        <Button size="sm" onClick={onAddClick}>첫 번째 고객 추가</Button>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            {['이름', '이메일', '회사', '세그먼트', 'AI 분석', ''].map((h) => (
              <th key={h} className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {customers.map((customer) => {
            const seg = segmentLabel[customer.segment] ?? { label: customer.segment, color: 'bg-gray-100 text-gray-700' };
            const analysis = analysisMap[customer.id];
            return (
              <>
                <tr key={customer.id} className="hover:bg-gray-50">
                  <td className="px-3 py-2 font-medium text-gray-800">
                    <button
                      onClick={() => setExpandedId(expandedId === customer.id ? null : customer.id)}
                      className="hover:text-blue-600 transition-colors text-left"
                    >
                      {customer.name}
                    </button>
                  </td>
                  <td className="px-3 py-2 text-gray-500">{customer.email}</td>
                  <td className="px-3 py-2 text-gray-500">{customer.company ?? '-'}</td>
                  <td className="px-3 py-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${seg.color}`}>{seg.label}</span>
                  </td>
                  <td className="px-3 py-2">
                    <button
                      onClick={() => handleAnalyze(customer.id)}
                      disabled={analyzingId === customer.id}
                      className="text-xs text-blue-600 hover:underline disabled:opacity-50"
                    >
                      {analyzingId === customer.id ? 'AI 분석 중...' : 'AI 분석'}
                    </button>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onEdit(customer)}
                        className="text-xs text-blue-500 hover:underline"
                      >
                        수정
                      </button>
                      <button
                        onClick={() => onDelete(customer.id)}
                        className="text-xs text-red-500 hover:underline"
                      >
                        삭제
                      </button>
                    </div>
                  </td>
                </tr>
                {expandedId === customer.id && (
                  <tr key={`${customer.id}-detail`} className="bg-gray-50">
                    <td colSpan={6} className="px-3 py-3">
                      <div className="text-xs text-gray-600 space-y-1">
                        <p><span className="font-medium">전화:</span> {customer.phone ?? '-'}</p>
                        <p><span className="font-medium">등록일:</span> {new Date(customer.createdAt).toLocaleDateString('ko-KR')}</p>
                      </div>
                      <ChurnRiskIndicator analysis={analysis} />
                    </td>
                  </tr>
                )}
              </>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
