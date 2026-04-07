import Link from 'next/link';

interface Insight {
  id: string;
  title: string;
  industry: string;
  analyzedAt: string;
}

interface AIInsightsSummaryProps {
  insights: Insight[];
}

export function AIInsightsSummary({ insights }: AIInsightsSummaryProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-700">AI 인사이트</h3>
        <Link href="/business" className="text-xs text-blue-600 hover:underline">
          전체 보기
        </Link>
      </div>
      {insights.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-sm text-gray-400">아직 분석 결과가 없습니다.</p>
          <Link
            href="/business/market-analysis/new"
            className="mt-2 inline-block text-sm text-blue-600 hover:underline"
          >
            첫 번째 시장 분석 시작하기
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {insights.slice(0, 4).map((insight) => (
            <li key={insight.id} className="flex items-start gap-3">
              <span className="mt-1 w-2 h-2 rounded-full bg-blue-400 shrink-0" />
              <div>
                <p className="text-sm text-gray-800 font-medium line-clamp-1">{insight.title}</p>
                <p className="text-xs text-gray-400">{insight.industry}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
