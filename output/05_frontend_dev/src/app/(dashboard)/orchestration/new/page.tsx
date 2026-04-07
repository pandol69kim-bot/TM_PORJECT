'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { useOrchestration } from '@/hooks/useOrchestration';
import { useAgents } from '@/hooks/useAgents';
import { PipelineStep } from '@/lib/api/orchestration';

export default function NewOrchestrationPage() {
  const router = useRouter();
  const { createPipeline } = useOrchestration();
  const { agents, loading: agentsLoading } = useAgents();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [steps, setSteps] = useState<PipelineStep[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addStep = (agentId: string, agentName: string) => {
    setSteps((prev) => [...prev, { order: prev.length, agentId, agentName }]);
  };

  const removeStep = (index: number) => {
    setSteps((prev) =>
      prev
        .filter((_, i) => i !== index)
        .map((s, i) => ({ ...s, order: i }))
    );
  };

  const moveStep = (index: number, dir: -1 | 1) => {
    const next = index + dir;
    if (next < 0 || next >= steps.length) return;
    setSteps((prev) => {
      const arr = [...prev];
      [arr[index], arr[next]] = [arr[next], arr[index]];
      return arr.map((s, i) => ({ ...s, order: i }));
    });
  };

  const handleSave = async () => {
    if (!name.trim()) { setError('파이프라인 이름을 입력해주세요.'); return; }
    if (steps.length === 0) { setError('최소 1개의 에이전트를 추가해주세요.'); return; }
    setSaving(true);
    setError(null);
    try {
      const pipeline = await createPipeline({ name: name.trim(), description: description.trim(), steps });
      router.push(`/orchestration/${pipeline.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : '파이프라인 저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="text-sm text-gray-400 hover:text-gray-600">← 뒤로</button>
        <h1 className="text-2xl font-bold text-gray-900">새 파이프라인 생성</h1>
      </div>

      {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

      {/* 기본 정보 */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
        <h2 className="text-sm font-semibold text-gray-700">기본 정보</h2>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">파이프라인 이름 *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 전체 비즈니스 분석 파이프라인"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">설명 (선택)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="파이프라인의 목적을 간략히 설명해주세요"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>
        </div>
      </div>

      {/* 에이전트 단계 구성 */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
        <h2 className="text-sm font-semibold text-gray-700">에이전트 단계 구성</h2>

        {/* 현재 단계 목록 */}
        {steps.length > 0 && (
          <div className="space-y-2">
            {steps.map((step, i) => (
              <div key={i} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 text-xs flex items-center justify-center font-bold shrink-0">
                  {i + 1}
                </span>
                <span className="text-sm text-gray-800 flex-1">{step.agentName}</span>
                <button
                  onClick={() => moveStep(i, -1)}
                  disabled={i === 0}
                  className="text-xs text-gray-400 hover:text-gray-600 disabled:opacity-30 px-1"
                >
                  ↑
                </button>
                <button
                  onClick={() => moveStep(i, 1)}
                  disabled={i === steps.length - 1}
                  className="text-xs text-gray-400 hover:text-gray-600 disabled:opacity-30 px-1"
                >
                  ↓
                </button>
                <button
                  onClick={() => removeStep(i)}
                  className="text-xs text-red-400 hover:text-red-600 px-1"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        {steps.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-4 border-2 border-dashed border-gray-200 rounded-lg">
            아래 에이전트를 클릭해 단계를 추가하세요
          </p>
        )}

        {/* 에이전트 선택 패널 */}
        <div>
          <p className="text-xs text-gray-500 mb-2">에이전트 선택 (클릭해서 추가)</p>
          {agentsLoading ? (
            <p className="text-xs text-gray-400">에이전트 목록 로딩 중...</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {agents.map((agent) => (
                <button
                  key={agent.id}
                  onClick={() => addStep(agent.id, agent.name)}
                  className="text-xs px-3 py-1.5 rounded-full border border-gray-200 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 transition-colors text-gray-600"
                >
                  + {agent.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 저장 버튼 */}
      <div className="flex gap-3">
        <Button
          onClick={handleSave}
          disabled={saving}
          size="sm"
        >
          {saving ? '저장 중...' : '파이프라인 저장'}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => router.back()}>취소</Button>
      </div>
    </div>
  );
}
