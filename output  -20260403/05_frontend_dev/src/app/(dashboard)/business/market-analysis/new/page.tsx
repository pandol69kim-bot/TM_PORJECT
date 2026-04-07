'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { businessAPI, MarketAnalysis } from '@/lib/api/business';
import { RevenueChart } from '@/components/dashboard/RevenueChart';

const schema = z.object({
  title: z.string().min(1, '제목을 입력하세요.'),
  industry: z.string().min(1, '산업 분야를 입력하세요.'),
  targetMarket: z.string().min(1, '타겟 시장을 입력하세요.'),
});

type FormData = z.infer<typeof schema>;

export default function NewMarketAnalysisPage() {
  const router = useRouter();
  const [result, setResult] = useState<MarketAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await businessAPI.createMarketAnalysis(data);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : '분석에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    const trendData = result.trends?.map((t, i) => ({ name: `트렌드 ${i + 1}`, value: i + 1 })) ?? [];
    return (
      <div className="space-y-6 max-w-2xl">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">분석 결과</h1>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => router.push(`/business/market-analysis/${result.id}`)}>
              결과 페이지로
            </Button>
            <Button variant="secondary" size="sm" onClick={() => router.push('/business/market-analysis')}>
              목록으로
            </Button>
          </div>
        </div>
        <Card title={result.title}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">시장 규모:</span> <span className="font-medium">{result.marketSize}</span></div>
              <div><span className="text-gray-500">성장률:</span> <span className="font-medium">{result.growthRate}</span></div>
            </div>
            <p className="text-sm text-gray-700">{result.summary}</p>
            {trendData.length > 0 && (
              <RevenueChart data={trendData} type="bar" title="주요 트렌드" label="중요도" />
            )}
            {result.opportunities?.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-green-700 mb-1">기회 요인</p>
                <ul className="text-sm text-gray-600 space-y-1">
                  {result.opportunities.map((o, i) => <li key={i}>• {o}</li>)}
                </ul>
              </div>
            )}
            {result.threats?.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-red-700 mb-1">위협 요인</p>
                <ul className="text-sm text-gray-600 space-y-1">
                  {result.threats.map((t, i) => <li key={i}>• {t}</li>)}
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
      <h1 className="text-2xl font-bold text-gray-900">새 시장 분석</h1>
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">{error}</div>
      )}
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="제목" id="title" {...register('title')} error={errors.title?.message} placeholder="예: 국내 SaaS 시장 분석" />
          <Input label="산업 분야" id="industry" {...register('industry')} error={errors.industry?.message} placeholder="예: SaaS, 이커머스, 헬스케어" />
          <Input label="타겟 시장" id="targetMarket" {...register('targetMarket')} error={errors.targetMarket?.message} placeholder="예: 국내 중소기업 대상" />
          <Button type="submit" isLoading={loading} className="w-full">
            AI 분석 시작
          </Button>
        </form>
      </Card>
    </div>
  );
}
