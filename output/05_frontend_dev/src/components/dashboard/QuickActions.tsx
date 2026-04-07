'use client';

import Link from 'next/link';

const actions = [
  { label: '시장 분석 생성', href: '/business/market-analysis/new', color: 'bg-blue-600 hover:bg-blue-700' },
  { label: '경쟁사 분석', href: '/business/competitor', color: 'bg-purple-600 hover:bg-purple-700' },
  { label: '재무 예측', href: '/business/financial', color: 'bg-green-600 hover:bg-green-700' },
  { label: '캠페인 만들기', href: '/marketing', color: 'bg-orange-500 hover:bg-orange-600' },
];

export function QuickActions() {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">빠른 실행</h3>
      <div className="grid grid-cols-2 gap-2">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className={`${action.color} text-white text-sm font-medium text-center py-2.5 px-3 rounded-md transition-colors`}
          >
            {action.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
