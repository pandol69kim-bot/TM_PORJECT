import Link from 'next/link';
import { Card } from '@/components/ui/Card';

const sections = [
  {
    title: '시장 분석',
    description: 'AI 기반 시장 규모, 성장률, 트렌드 분석',
    href: '/business/market-analysis',
    color: 'bg-blue-50 text-blue-700',
  },
  {
    title: '경쟁사 분석',
    description: 'SWOT 분석 및 경쟁사 비교 인사이트',
    href: '/business/competitor',
    color: 'bg-purple-50 text-purple-700',
  },
  {
    title: '재무 예측',
    description: '과거 데이터 기반 매출·비용 3개 기간 예측',
    href: '/business/financial',
    color: 'bg-green-50 text-green-700',
  },
];

export default function BusinessPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">비즈니스 분석</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sections.map((s) => (
          <Link key={s.href} href={s.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-3 ${s.color}`}>
                {s.title}
              </div>
              <p className="text-sm text-gray-600">{s.description}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
