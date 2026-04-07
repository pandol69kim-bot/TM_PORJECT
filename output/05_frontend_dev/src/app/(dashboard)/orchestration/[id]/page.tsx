'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { usePipelineDetail } from '@/hooks/useOrchestration';
import { PipelineRun, RunLog } from '@/lib/api/orchestration';

const statusColors: Record<string, string> = {
  completed: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
  running: 'bg-yellow-100 text-yellow-700',
};

const statusLabel: Record<string, string> = {
  completed: '완료',
  failed: '실패',
  running: '실행 중',
};

function LogCard({ log, initialOpen = false }: { log: RunLog; initialOpen?: boolean }) {
  const [open, setOpen] = useState(initialOpen);
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(log.output ?? '').then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    const blob = new Blob([log.output ?? ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `step${log.stepOrder + 1}_${log.agentName}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="border border-gray-100 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-50 transition-colors"
      >
        <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 text-xs flex items-center justify-center font-bold shrink-0">
          {log.stepOrder + 1}
        </span>
        <span className="text-sm text-gray-700 flex-1">{log.agentName}</span>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[log.status] ?? 'bg-gray-100 text-gray-600'}`}>
          {statusLabel[log.status] ?? log.status}
        </span>
        <span className="text-gray-400 text-xs">{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div className="px-3 pb-3 border-t border-gray-100 bg-gray-50">
          {log.output ? (
            <div className="mt-2">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs font-medium text-gray-500">출력</p>
                <div className="flex gap-1.5">
                  <button
                    onClick={handleCopy}
                    className="text-xs px-2 py-0.5 rounded bg-white border border-gray-200 hover:bg-gray-100 text-gray-600 transition-colors"
                  >
                    {copied ? '✓ 복사됨' : '복사'}
                  </button>
                  <button
                    onClick={handleDownload}
                    className="text-xs px-2 py-0.5 rounded bg-white border border-gray-200 hover:bg-gray-100 text-gray-600 transition-colors"
                  >
                    ↓ 다운로드
                  </button>
                </div>
              </div>
              <p className="text-xs text-gray-700 whitespace-pre-wrap bg-white rounded p-2 border border-gray-100">{log.output}</p>
            </div>
          ) : (
            <p className="text-xs text-gray-400 mt-2 py-1">출력 없음</p>
          )}
          {log.error && (
            <div className="mt-2">
              <p className="text-xs font-medium text-red-500 mb-1">오류</p>
              <p className="text-xs text-red-600 bg-red-50 rounded p-2 border border-red-100">{log.error}</p>
            </div>
          )}
          <p className="text-xs text-gray-400 mt-2">{new Date(log.timestamp).toLocaleString('ko-KR')}</p>
        </div>
      )}
    </div>
  );
}

function RunSection({ run, initialOpen = false }: { run: PipelineRun; initialOpen?: boolean }) {
  const [open, setOpen] = useState(initialOpen);
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors"
      >
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[run.status] ?? 'bg-gray-100 text-gray-600'}`}>
          {statusLabel[run.status] ?? run.status}
        </span>
        <span className="text-sm text-gray-700 flex-1 line-clamp-1">입력: {run.input}</span>
        <span className="text-xs text-gray-400">{new Date(run.startedAt).toLocaleString('ko-KR')}</span>
        <span className="text-gray-400 text-xs">{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-2 border-t border-gray-100">
          <p className="text-xs text-gray-500 mt-3 mb-2">단계별 실행 결과 ({run.logs.length}단계)</p>
          <div className="space-y-1.5">
            {run.logs.map((log, i) => (
              <LogCard key={i} log={log} initialOpen={initialOpen} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrchestrationDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = String(params.id);
  const { pipeline, runs, loading, running, error, runPipeline } = usePipelineDetail(id);

  const [runInput, setRunInput] = useState('');
  const [runError, setRunError] = useState<string | null>(null);
  const [lastRun, setLastRun] = useState<PipelineRun | null>(null);

  const handleRun = async () => {
    if (!runInput.trim()) { setRunError('실행할 내용을 입력해주세요.'); return; }
    setRunError(null);
    setLastRun(null);
    try {
      const result = await runPipeline(runInput.trim());
      setLastRun(result);
      setRunInput('');
    } catch (e) {
      setRunError(e instanceof Error ? e.message : '파이프라인 실행에 실패했습니다.');
    }
  };

  if (loading) return <p className="text-sm text-gray-400">불러오는 중...</p>;
  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (!pipeline) return null;

  const sortedSteps = [...pipeline.steps].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-6 max-w-3xl">
      {/* 헤더 */}
      <div className="flex items-start gap-3">
        <button onClick={() => router.back()} className="text-sm text-gray-400 hover:text-gray-600 mt-1">← 뒤로</button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{pipeline.name}</h1>
          {pipeline.description && (
            <p className="text-sm text-gray-500 mt-1">{pipeline.description}</p>
          )}
        </div>
        <button
          onClick={() => router.push(`/orchestration/new`)}
          className="text-xs text-gray-400 hover:text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5"
        >
          새 파이프라인
        </button>
      </div>

      {/* 파이프라인 흐름 */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">파이프라인 구성 ({sortedSteps.length}단계)</h2>
        <div className="flex flex-wrap items-center gap-2">
          {sortedSteps.map((step, i) => (
            <span key={i} className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 bg-blue-50 text-blue-700 text-xs px-3 py-1.5 rounded-lg font-medium">
                <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center">
                  {i + 1}
                </span>
                {step.agentName}
              </span>
              {i < sortedSteps.length - 1 && (
                <span className="text-gray-300 font-bold">→</span>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* 파이프라인 실행 */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
        <h2 className="text-sm font-semibold text-gray-700">파이프라인 실행</h2>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">실행 입력값</label>
          <textarea
            value={runInput}
            onChange={(e) => setRunInput(e.target.value)}
            rows={3}
            placeholder="에이전트들이 처리할 주제나 데이터를 입력하세요&#10;예: 국내 SaaS 스타트업 시장 분석 및 고객 전략 수립"
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>
        {runError && <p className="text-xs text-red-600">{runError}</p>}
        <div className="flex items-center gap-3">
          <Button onClick={handleRun} disabled={running} size="sm">
            {running ? '⚡ 실행 중...' : '⚡ 파이프라인 실행'}
          </Button>
          {running && (
            <p className="text-xs text-gray-400 animate-pulse">
              AI가 {sortedSteps.length}개 에이전트를 순차 실행 중입니다. 잠시 기다려주세요...
            </p>
          )}
        </div>

        {/* 방금 실행한 결과 */}
        {lastRun && (
          <div className="mt-2 space-y-2">
            <p className="text-xs font-medium text-gray-600">실행 결과</p>
            <RunSection run={lastRun} initialOpen={true} />
          </div>
        )}
      </div>

      {/* 실행 기록 — lastRun과 중복되는 항목 제외 */}
      {runs.filter((r) => r.id !== lastRun?.id).length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-700">
            실행 기록 (최근 {runs.filter((r) => r.id !== lastRun?.id).length}건)
          </h2>
          <div className="space-y-2">
            {runs
              .filter((r) => r.id !== lastRun?.id)
              .map((run) => (
                <RunSection key={run.id} run={run} />
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
