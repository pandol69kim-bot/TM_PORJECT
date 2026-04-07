'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { businessAPI, MarketAnalysis } from '@/lib/api/business';

export default function MarketAnalysisPage() {
  const [analyses, setAnalyses] = useState<MarketAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    businessAPI
      .getMarketAnalyses()
      .then((res) => setAnalyses(res.data ?? []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">시장 분석</h1>
        <Link href="/business/market-analysis/new">
          <Button size="sm">새 분석 생성</Button>
        </Link>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">{error}</div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400">불러오는 중...</div>
      ) : analyses.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">아직 시장 분석 결과가 없습니다.</p>
            <Link href="/business/market-analysis/new">
              <Button>첫 번째 시장 분석 시작하기</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {analyses.map((a) => (
            <Card key={a.id}>
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-gray-900">{a.title}</h3>
                  <span className="text-xs text-gray-400 shrink-0 ml-2">
                    {new Date(a.createdAt).toLocaleDateString('ko-KR')}
                  </span>
                </div>
                <p className="text-xs text-blue-600 font-medium">{a.industry}</p>
                <p className="text-sm text-gray-600 line-clamp-2">{a.summary}</p>
                {a.trends?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {a.trends.slice(0, 3).map((t, i) => (
                      <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                <div className="pt-2 border-t border-gray-100">
                  <Link
                    href={`/business/market-analysis/${a.id}`}
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium"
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
