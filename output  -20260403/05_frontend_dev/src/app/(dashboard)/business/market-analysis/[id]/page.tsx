'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { businessAPI, MarketAnalysis } from '@/lib/api/business';
import { RevenueChart } from '@/components/dashboard/RevenueChart';
import { usePdfDownload } from '@/hooks/usePdfDownload';

export default function MarketAnalysisDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [analysis, setAnalysis] = useState<MarketAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { contentRef, download, downloading } = usePdfDownload('시장분석결과');

  useEffect(() => {
    businessAPI
      .getMarketAnalysis(String(params.id))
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
        <Button variant="secondary" size="sm" onClick={() => router.push('/business/market-analysis')}>
          목록으로
        </Button>
      </div>
    );
  }

  if (!analysis) return null;

  const trendData = analysis.trends?.map((t, i) => ({ name: `트렌드 ${i + 1}`, value: i + 1 })) ?? [];

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">시장 분석 결과</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {analysis.createdAt ? new Date(analysis.createdAt).toLocaleString('ko-KR') : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" isLoading={downloading} onClick={download}>
            PDF 다운로드
          </Button>
          <Button variant="secondary" size="sm" onClick={() => router.push('/business/market-analysis')}>
            목록으로
          </Button>
        </div>
      </div>

      <div ref={contentRef}>

      <Card title={analysis.title}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">산업 분야:</span>{' '}
              <span className="font-medium">{analysis.industry}</span>
            </div>
            <div>
              <span className="text-gray-500">타겟 시장:</span>{' '}
              <span className="font-medium">{analysis.targetMarket}</span>
            </div>
            <div>
              <span className="text-gray-500">시장 규모:</span>{' '}
              <span className="font-medium">{analysis.marketSize}</span>
            </div>
            <div>
              <span className="text-gray-500">성장률:</span>{' '}
              <span className="font-medium">{analysis.growthRate}</span>
            </div>
          </div>

          {analysis.summary && (
            <p className="text-sm text-gray-700 leading-relaxed">{analysis.summary}</p>
          )}

          {trendData.length > 0 && (
            <RevenueChart data={trendData} type="bar" title="주요 트렌드" label="중요도" />
          )}

          {analysis.trends?.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-blue-700 mb-2">주요 트렌드</p>
              <ul className="text-sm text-gray-600 space-y-1">
                {analysis.trends.map((t, i) => (
                  <li key={i}>• {t}</li>
                ))}
              </ul>
            </div>
          )}

          {analysis.opportunities?.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-green-700 mb-2">기회 요인</p>
              <ul className="text-sm text-gray-600 space-y-1">
                {analysis.opportunities.map((o, i) => (
                  <li key={i}>• {o}</li>
                ))}
              </ul>
            </div>
          )}

          {analysis.threats?.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-red-700 mb-2">위협 요인</p>
              <ul className="text-sm text-gray-600 space-y-1">
                {analysis.threats.map((t, i) => (
                  <li key={i}>• {t}</li>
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
