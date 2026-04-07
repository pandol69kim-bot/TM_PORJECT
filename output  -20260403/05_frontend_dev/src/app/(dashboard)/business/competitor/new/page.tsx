'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { businessAPI, CompetitorAnalysis } from '@/lib/api/business';

const schema = z.object({
  myBusiness: z.string().min(1, '내 비즈니스를 설명하세요.'),
  competitors: z.string().min(1, '경쟁사를 입력하세요.'),
});

type FormData = z.infer<typeof schema>;

const swotColors = {
  strengths: 'bg-green-50 border-green-200 text-green-800',
  weaknesses: 'bg-red-50 border-red-200 text-red-800',
  opportunities: 'bg-blue-50 border-blue-200 text-blue-800',
  threats: 'bg-yellow-50 border-yellow-200 text-yellow-800',
};

const swotLabels = {
  strengths: '강점',
  weaknesses: '약점',
  opportunities: '기회',
  threats: '위협',
};

export default function NewCompetitorPage() {
  const router = useRouter();
  const [result, setResult] = useState<CompetitorAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError(null);
    try {
      const competitors = data.competitors.split(',').map((c) => c.trim()).filter(Boolean);
      const res = await businessAPI.createCompetitorAnalysis({ myBusiness: data.myBusiness, competitors });
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : '분석에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="space-y-6 max-w-2xl">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">경쟁사 분석 결과</h1>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => router.push(`/business/competitor/${result.id}`)}>
              결과 페이지로
            </Button>
            <Button variant="secondary" size="sm" onClick={() => router.push('/business/competitor')}>
              목록으로
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {(Object.keys(swotLabels) as (keyof typeof swotLabels)[]).map((key) => (
            <div key={key} className={`p-4 rounded-lg border ${swotColors[key]}`}>
              <p className="text-xs font-bold uppercase mb-2">{swotLabels[key]}</p>
              <ul className="text-sm space-y-1">
                {result.swot?.[key]?.map((item, i) => <li key={i}>• {item}</li>)}
              </ul>
            </div>
          ))}
        </div>

        {result.recommendations?.length > 0 && (
          <Card title="전략 추천">
            <ul className="text-sm text-gray-700 space-y-2">
              {result.recommendations.map((r, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-purple-500 font-bold shrink-0">{i + 1}.</span>
                  {r}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-md space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">새 경쟁사 분석</h1>
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">{error}</div>
      )}
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="내 비즈니스 설명"
            id="myBusiness"
            {...register('myBusiness')}
            error={errors.myBusiness?.message}
            placeholder="예: 국내 중소기업 대상 SaaS 회계 솔루션"
          />
          <Input
            label="경쟁사 (쉼표로 구분)"
            id="competitors"
            {...register('competitors')}
            error={errors.competitors?.message}
            placeholder="예: 더존비즈온, 영림원소프트랩, 이카운트"
          />
          <Button type="submit" isLoading={loading} className="w-full">
            AI SWOT 분석 시작
          </Button>
        </form>
      </Card>
    </div>
  );
}
