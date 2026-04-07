'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { RevenueChart } from '@/components/dashboard/RevenueChart';
import { businessAPI, FinancialForecast } from '@/lib/api/business';

const DEFAULT_PERIODS = ['1월', '2월', '3월', '4월', '5월', '6월'];

export default function NewFinancialPage() {
  const router = useRouter();
  const [result, setResult] = useState<FinancialForecast | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [revenue, setRevenue] = useState('1000,1200,1100,1300,1500,1400');
  const [costs, setCosts] = useState('800,900,850,1000,1100,1050');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const revenueArr = revenue.split(',').map((v) => Number(v.trim()));
      const costsArr = costs.split(',').map((v) => Number(v.trim()));
      const res = await businessAPI.createFinancialForecast({
        revenue: revenueArr,
        costs: costsArr,
        periods: DEFAULT_PERIODS.slice(0, revenueArr.length),
      });
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : '예측에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    const chartData = result.projectedRevenue.map((v, i) => ({
      name: `예측 ${i + 1}기`,
      value: v,
      value2: result.projectedCosts[i],
    }));

    return (
      <div className="space-y-6 max-w-2xl">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">재무 예측 결과</h1>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => router.push(`/business/financial/${result.id}`)}>
              결과 페이지로
            </Button>
            <Button variant="secondary" size="sm" onClick={() => router.push('/business/financial')}>
              목록으로
            </Button>
          </div>
        </div>

        <RevenueChart data={chartData} type="line" title="예측 매출 vs 비용" label="매출" label2="비용" />

        <Card>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-500">손익분기점</p>
              <p className="text-lg font-bold text-gray-900">{result.breakEvenPoint}</p>
            </div>
            {result.insights?.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">주요 인사이트</p>
                <ul className="text-sm text-gray-600 space-y-1">
                  {result.insights.map((ins, i) => <li key={i}>• {ins}</li>)}
                </ul>
              </div>
            )}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-md space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">새 재무 예측</h1>
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">{error}</div>
      )}
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="과거 매출 (쉼표 구분, 단위: 만원)"
            value={revenue}
            onChange={(e) => setRevenue(e.target.value)}
            placeholder="1000,1200,1100,..."
          />
          <Input
            label="과거 비용 (쉼표 구분, 단위: 만원)"
            value={costs}
            onChange={(e) => setCosts(e.target.value)}
            placeholder="800,900,850,..."
          />
          <p className="text-xs text-gray-400">입력한 데이터 기준으로 향후 3개 기간을 AI가 예측합니다.</p>
          <Button type="submit" isLoading={loading} className="w-full">
            AI 재무 예측 시작
          </Button>
        </form>
      </Card>
    </div>
  );
}
