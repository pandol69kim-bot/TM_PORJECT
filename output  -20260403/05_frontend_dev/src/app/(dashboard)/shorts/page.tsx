'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useShortsList } from '@/hooks/useShorts';

const durationLabel: Record<number, string> = { 15: '15초', 30: '30초', 60: '60초' };
const styleLabel: Record<string, string> = {
  informative: '정보형',
  entertaining: '오락형',
  promotional: '홍보형',
};
const styleColor: Record<string, string> = {
  informative: 'bg-blue-100 text-blue-700',
  entertaining: 'bg-yellow-100 text-yellow-700',
  promotional: 'bg-purple-100 text-purple-700',
};

export default function ShortsListPage() {
  const router = useRouter();
  const { items, loading, error, deleteItem } = useShortsList();

  if (error) return <p className="text-sm text-red-600">{error}</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">유튜브 쇼츠</h1>
        <Button size="sm" onClick={() => router.push('/shorts/new')}>+ 새 쇼츠 생성</Button>
      </div>

      {loading && <p className="text-sm text-gray-400">불러오는 중...</p>}

      {!loading && items.length === 0 && (
        <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded-xl">
          <p className="text-4xl mb-3">▶</p>
          <p className="text-sm text-gray-400 mb-4">저장된 쇼츠가 없습니다.</p>
          <Button size="sm" onClick={() => router.push('/shorts/new')}>첫 번째 쇼츠 생성하기</Button>
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => router.push(`/shorts/${item.id}`)}
            >
              <div className="p-4 space-y-3">
                {/* 스타일 뱃지 + 길이 */}
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${styleColor[item.style] ?? 'bg-gray-100 text-gray-600'}`}>
                    {styleLabel[item.style] ?? item.style}
                  </span>
                  <span className="text-xs text-gray-400">{durationLabel[item.duration] ?? `${item.duration}초`}</span>
                </div>

                {/* 제목 */}
                <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-snug">
                  {item.title || item.topic}
                </h3>

                {/* 주제 */}
                <p className="text-xs text-gray-500">주제: {item.topic}</p>

                {/* 해시태그 */}
                {item.hashtags && item.hashtags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {item.hashtags.slice(0, 3).map((tag, i) => (
                      <span key={i} className="text-xs text-blue-500">
                        {tag.startsWith('#') ? tag : `#${tag}`}
                      </span>
                    ))}
                    {item.hashtags.length > 3 && (
                      <span className="text-xs text-gray-400">+{item.hashtags.length - 3}</span>
                    )}
                  </div>
                )}

                {/* 날짜 + 삭제 */}
                <div className="flex items-center justify-between pt-1 border-t border-gray-50">
                  <span className="text-xs text-gray-400">
                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString('ko-KR') : ''}
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteItem(item.id); }}
                    className="text-xs text-red-400 hover:text-red-600 transition-colors"
                  >
                    삭제
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
