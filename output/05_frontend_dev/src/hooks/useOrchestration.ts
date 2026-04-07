import { useState, useEffect, useCallback } from 'react';
import { orchestrationAPI, OrchestrationPipeline, PipelineRun, PipelineInput } from '@/lib/api/orchestration';

export function useOrchestration() {
  const [pipelines, setPipelines] = useState<OrchestrationPipeline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPipelines = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await orchestrationAPI.getList();
      setPipelines(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : '파이프라인 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPipelines();
  }, [fetchPipelines]);

  const createPipeline = async (data: PipelineInput): Promise<OrchestrationPipeline> => {
    const pipeline = await orchestrationAPI.create(data);
    setPipelines((prev) => [pipeline, ...prev]);
    return pipeline;
  };

  const updatePipeline = async (id: string, data: Partial<PipelineInput>): Promise<OrchestrationPipeline> => {
    const updated = await orchestrationAPI.update(id, data);
    setPipelines((prev) => prev.map((p) => (p.id === id ? updated : p)));
    return updated;
  };

  const deletePipeline = async (id: string): Promise<void> => {
    await orchestrationAPI.delete(id);
    setPipelines((prev) => prev.filter((p) => p.id !== id));
  };

  return { pipelines, loading, error, refetch: fetchPipelines, createPipeline, updatePipeline, deletePipeline };
}

export function usePipelineDetail(id: string) {
  const [pipeline, setPipeline] = useState<OrchestrationPipeline | null>(null);
  const [runs, setRuns] = useState<PipelineRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [p, r] = await Promise.all([
        orchestrationAPI.get(id),
        orchestrationAPI.getRuns(id),
      ]);
      setPipeline(p);
      setRuns(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : '파이프라인 정보를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const runPipeline = async (input: string): Promise<PipelineRun> => {
    setRunning(true);
    try {
      const result = await orchestrationAPI.run(id, input);
      setRuns((prev) => [result, ...prev]);
      return result;
    } finally {
      setRunning(false);
    }
  };

  return { pipeline, runs, loading, running, error, refetch: fetchDetail, runPipeline };
}
