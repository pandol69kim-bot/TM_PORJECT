'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { RevenueChart } from '@/components/dashboard/RevenueChart';
import { businessAPI, FinancialForecast } from '@/lib/api/business';
import { usePdfDownload } from '@/hooks/usePdfDownload';

export default function FinancialForecastDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [forecast, setForecast] = useState<FinancialForecast | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { contentRef, download, downloading } = usePdfDownload('재무예측결과');

  useEffect(() => {
    businessAPI
      .getFinancialForecast(String(params.id))
      .then(setForecast)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return <div className="text-center py-12 text-gray-400">불러오는 중...</div>;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">{error}</div>
        <Button variant="secondary" size="sm" onClick={() => router.push('/business/financial')}>
          목록으로
        </Button>
      </div>
    );
  }

  if (!forecast) return null;

  const chartData = forecast.projectedRevenue?.map((v, i) => ({
    name: `예측 ${i + 1}기`,
    value: v,
    value2: forecast.projectedCosts?.[i],
  })) ?? [];

  const historicalData = forecast.revenue?.map((v, i) => ({
    name: forecast.periods?.[i] ?? `${i + 1}기`,
    value: v,
    value2: forecast.costs?.[i],
  })) ?? [];

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">재무 예측 결과</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {forecast.createdAt ? new Date(forecast.createdAt).toLocaleString('ko-KR') : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" isLoading={downloading} onClick={download}>
            PDF 다운로드
          </Button>
          <Button variant="secondary" size="sm" onClick={() => router.push('/business/financial')}>
            목록으로
          </Button>
        </div>
      </div>

      <div ref={contentRef}>
      {historicalData.length > 0 && (
        <RevenueChart data={historicalData} type="bar" title="입력 데이터 (매출 vs 비용)" label="매출" label2="비용" />
      )}

      {chartData.length > 0 && (
        <RevenueChart data={chartData} type="line" title="AI 예측 매출 vs 비용" label="예측 매출" label2="예측 비용" />
      )}

      <Card>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-500 mb-1">손익분기점</p>
            <p className="text-lg font-bold text-gray-900">{forecast.breakEvenPoint || '-'}</p>
          </div>

          {forecast.projectedRevenue?.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2">예측 수치</p>
              <div className="overflow-x-auto">
                <table className="text-sm w-full">
                  <thead>
                    <tr className="text-gray-500 text-xs border-b border-gray-100">
                      <th className="text-left py-1 pr-4">기간</th>
                      <th className="text-right py-1 pr-4">예측 매출</th>
                      <th className="text-right py-1">예측 비용</th>
                    </tr>
                  </thead>
                  <tbody>
                    {forecast.projectedRevenue.map((rev, i) => (
                      <tr key={i} className="border-b border-gray-50">
                        <td className="py-1 pr-4 text-gray-600">예측 {i + 1}기</td>
                        <td className="py-1 pr-4 text-right font-medium text-green-700">
                          {rev.toLocaleString()}
                        </td>
                        <td className="py-1 text-right font-medium text-red-700">
                          {forecast.projectedCosts?.[i]?.toLocaleString() ?? '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {forecast.insights?.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2">주요 인사이트</p>
              <ul className="text-sm text-gray-600 space-y-1">
                {forecast.insights.map((ins, i) => (
                  <li key={i}>• {ins}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Card>
      </div>
    </div>
  );
}
