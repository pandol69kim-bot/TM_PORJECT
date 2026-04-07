'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { businessAPI, CompetitorAnalysis } from '@/lib/api/business';
import { usePdfDownload } from '@/hooks/usePdfDownload';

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

export default function CompetitorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [analysis, setAnalysis] = useState<CompetitorAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { contentRef, download, downloading } = usePdfDownload('경쟁사분석결과');

  useEffect(() => {
    businessAPI
      .getCompetitorAnalysis(String(params.id))
      .then(setAnalysis)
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
        <Button variant="secondary" size="sm" onClick={() => router.push('/business/competitor')}>
          목록으로
        </Button>
      </div>
    );
  }

  if (!analysis) return null;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">경쟁사 분석 결과</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {analysis.createdAt ? new Date(analysis.createdAt).toLocaleString('ko-KR') : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" isLoading={downloading} onClick={download}>
            PDF 다운로드
          </Button>
          <Button variant="secondary" size="sm" onClick={() => router.push('/business/competitor')}>
            목록으로
          </Button>
        </div>
      </div>

      <div ref={contentRef}>
      <Card>
        <div className="space-y-1 text-sm">
          <div>
            <span className="text-gray-500">내 비즈니스:</span>{' '}
            <span className="font-medium">{analysis.myBusiness}</span>
          </div>
          {analysis.competitors?.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-gray-500">경쟁사:</span>
              {analysis.competitors.map((c, i) => (
                <span key={i} className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                  {c}
                </span>
              ))}
            </div>
          )}
        </div>
      </Card>

      {analysis.swot && (
        <div className="grid grid-cols-2 gap-3">
          {(Object.keys(swotLabels) as (keyof typeof swotLabels)[]).map((key) => (
            <div key={key} className={`p-4 rounded-lg border ${swotColors[key]}`}>
              <p className="text-xs font-bold uppercase mb-2">{swotLabels[key]}</p>
              <ul className="text-sm space-y-1">
                {analysis.swot?.[key]?.map((item, i) => <li key={i}>• {item}</li>)}
              </ul>
            </div>
          ))}
        </div>
      )}

      {analysis.competitorSummaries && analysis.competitorSummaries.length > 0 && (
        <Card title="경쟁사별 요약">
          <div className="space-y-4">
            {analysis.competitorSummaries.map((cs, i) => (
              <div key={i} className="border-b border-gray-100 last:border-0 pb-3 last:pb-0">
                <p className="text-sm font-semibold text-gray-800 mb-1">{cs.name}</p>
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                  <div>
                    <span className="text-green-600 font-medium">강점:</span>{' '}
                    {cs.strengths.join(', ')}
                  </div>
                  <div>
                    <span className="text-red-600 font-medium">약점:</span>{' '}
                    {cs.weaknesses.join(', ')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {analysis.recommendations?.length > 0 && (
        <Card title="전략 추천">
          <ul className="text-sm text-gray-700 space-y-2">
            {analysis.recommendations.map((r, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-purple-500 font-bold shrink-0">{i + 1}.</span>
                {r}
              </li>
            ))}
          </ul>
        </Card>
      )}
      </div>
    </div>
  );
}
