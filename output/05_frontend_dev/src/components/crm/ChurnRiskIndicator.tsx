'use client';

import { CustomerAnalysis } from '@/lib/api/crm';

interface ChurnRiskIndicatorProps {
  analysis?: CustomerAnalysis;
}

const riskLevelStyle: Record<string, { bg: string; text: string; label: string }> = {
  low:    { bg: 'bg-green-50 border-green-200',  text: 'text-green-700',  label: '낮음' },
  medium: { bg: 'bg-yellow-50 border-yellow-200', text: 'text-yellow-700', label: '중간' },
  high:   { bg: 'bg-red-50 border-red-200',      text: 'text-red-700',    label: '높음' },
};

export function ChurnRiskIndicator({ analysis }: ChurnRiskIndicatorProps) {
  if (!analysis) return null;

  const { churnRisk, upsellOpportunity } = analysis;
  const risk = riskLevelStyle[churnRisk?.riskLevel] ?? riskLevelStyle.medium;

  return (
    <div className="mt-3 space-y-2 text-xs">
      {/* 이탈 위험 */}
      {churnRisk && (
        <div className={`border rounded-md p-3 ${risk.bg}`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className={`font-semibold ${risk.text}`}>이탈 위험 분석</span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${risk.bg} ${risk.text} border ${risk.bg.replace('bg-', 'border-').replace('-50', '-300')}`}>
              {risk.label} ({churnRisk.riskScore}/100)
            </span>
          </div>
          {churnRisk.keyFactors?.length > 0 && (
            <div className="mb-1.5">
              <span className={`font-medium ${risk.text}`}>주요 요인: </span>
              <span className="text-gray-600">{churnRisk.keyFactors.join(' · ')}</span>
            </div>
          )}
          {churnRisk.recommendations?.length > 0 && (
            <ul className="text-gray-600 space-y-0.5">
              {churnRisk.recommendations.map((r, i) => (
                <li key={i}>→ {r}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* 업셀링 기회 */}
      {upsellOpportunity && (
        <div className="bg-green-50 border border-green-200 rounded-md p-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-semibold text-green-700">업셀링 기회</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-300">
              전환 확률 {Math.round((upsellOpportunity.conversionProbability ?? 0) * 100)}%
            </span>
          </div>
          {upsellOpportunity.recommendedProducts?.length > 0 && (
            <div className="mb-1.5">
              <span className="font-medium text-green-700">추천 상품: </span>
              <span className="text-gray-600">{upsellOpportunity.recommendedProducts.join(', ')}</span>
            </div>
          )}
          {upsellOpportunity.reasoning && (
            <p className="text-gray-600">{upsellOpportunity.reasoning}</p>
          )}
        </div>
      )}
    </div>
  );
}
