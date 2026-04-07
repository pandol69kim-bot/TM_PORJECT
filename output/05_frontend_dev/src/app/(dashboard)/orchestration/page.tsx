'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { useOrchestration } from '@/hooks/useOrchestration';

export default function OrchestrationListPage() {
  const router = useRouter();
  const { pipelines, loading, error, deletePipeline } = useOrchestration();

  if (error) return <p className="text-sm text-red-600">{error}</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">오케스트레이션 관리</h1>
          <p className="text-sm text-gray-500 mt-1">여러 에이전트를 순서대로 연결해 자동화 파이프라인을 구성합니다.</p>
        </div>
        <Button size="sm" onClick={() => router.push('/orchestration/new')}>+ 새 파이프라인</Button>
      </div>

      {loading && <p className="text-sm text-gray-400">불러오는 중...</p>}

      {!loading && pipelines.length === 0 && (
        <div className="text-center py-20 border-2 border-dashed border-gray-200 rounded-xl">
          <p className="text-4xl mb-3">⚡</p>
          <p className="text-sm text-gray-500 mb-2 font-medium">등록된 파이프라인이 없습니다</p>
          <p className="text-xs text-gray-400 mb-4">에이전트들을 연결해 반복 업무를 자동화해보세요.</p>
          <Button size="sm" onClick={() => router.push('/orchestration/new')}>첫 파이프라인 만들기</Button>
        </div>
      )}

      {!loading && pipelines.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {pipelines.map((pipeline) => (
            <div
              key={pipeline.id}
              onClick={() => router.push(`/orchestration/${pipeline.id}`)}
              className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-gray-900 leading-snug">{pipeline.name}</h3>
                <span className="shrink-0 text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                  {pipeline.steps.length}단계
                </span>
              </div>

              {pipeline.description && (
                <p className="text-xs text-gray-500 line-clamp-2">{pipeline.description}</p>
              )}

              {/* 에이전트 흐름 미리보기 */}
              <div className="flex flex-wrap items-center gap-1">
                {pipeline.steps
                  .slice()
                  .sort((a, b) => a.order - b.order)
                  .map((step, i) => (
                    <span key={i} className="flex items-center gap-1">
                      <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                        {step.agentName}
                      </span>
                      {i < pipeline.steps.length - 1 && (
                        <span className="text-gray-300 text-xs">→</span>
                      )}
                    </span>
                  ))}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                <span className="text-xs text-gray-400">
                  {pipeline.updatedAt ? new Date(pipeline.updatedAt).toLocaleDateString('ko-KR') : ''}
                </span>
                <button
                  onClick={(e) => { e.stopPropagation(); deletePipeline(pipeline.id); }}
                  className="text-xs text-red-400 hover:text-red-600 transition-colors"
                >
                  삭제
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
