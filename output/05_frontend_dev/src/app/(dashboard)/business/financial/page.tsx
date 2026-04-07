'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { businessAPI, FinancialForecast } from '@/lib/api/business';

export default function FinancialListPage() {
  const [forecasts, setForecasts] = useState<FinancialForecast[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    businessAPI
      .getFinancialForecasts()
      .then((res) => setForecasts(res.data ?? []))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">재무 예측</h1>
        <Link href="/business/financial/new">
          <Button size="sm">새 예측 시작</Button>
        </Link>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">{error}</div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400">불러오는 중...</div>
      ) : forecasts.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">아직 재무 예측 결과가 없습니다.</p>
            <Link href="/business/financial/new">
              <Button>첫 번째 재무 예측 시작하기</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {forecasts.map((f) => (
            <Card key={f.id}>
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <p className="text-xs text-gray-400">
                    {f.createdAt ? new Date(f.createdAt).toLocaleDateString('ko-KR') : ''}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div className="text-center bg-green-50 rounded p-2">
                    <p className="text-xs text-gray-500">예측 매출 1기</p>
                    <p className="font-semibold text-green-700">
                      {f.projectedRevenue?.[0]?.toLocaleString() ?? '-'}
                    </p>
                  </div>
                  <div className="text-center bg-red-50 rounded p-2">
                    <p className="text-xs text-gray-500">예측 비용 1기</p>
                    <p className="font-semibold text-red-700">
                      {f.projectedCosts?.[0]?.toLocaleString() ?? '-'}
                    </p>
                  </div>
                  <div className="text-center bg-blue-50 rounded p-2">
                    <p className="text-xs text-gray-500">손익분기점</p>
                    <p className="font-semibold text-blue-700 text-xs leading-tight">
                      {f.breakEvenPoint || '-'}
                    </p>
                  </div>
                </div>
                {f.insights?.length > 0 && (
                  <p className="text-sm text-gray-600 line-clamp-2">{f.insights[0]}</p>
                )}
                <div className="pt-2 border-t border-gray-100">
                  <Link
                    href={`/business/financial/${f.id}`}
                    className="text-sm text-green-600 hover:text-green-800 font-medium"
                  >
                    결과 보기 →
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
