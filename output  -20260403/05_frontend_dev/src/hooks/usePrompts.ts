import { useState, useEffect, useCallback } from 'react';
import { promptsAPI, Prompt, AgentId } from '@/lib/api/prompts';

export function usePrompts(agentId?: AgentId) {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPrompts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await promptsAPI.getList(agentId);
      setPrompts(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : '프롬프트 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, [agentId]);

  useEffect(() => {
    fetchPrompts();
  }, [fetchPrompts]);

  const createPrompt = async (data: { agentId: AgentId; name: string; content: string }) => {
    const created = await promptsAPI.create(data);
    setPrompts((prev) => [...prev, created]);
    return created;
  };

  const updatePrompt = async (id: string, data: { name?: string; content?: string }) => {
    const updated = await promptsAPI.update(id, data);
    setPrompts((prev) => prev.map((p) => (p.id === id ? updated : p)));
    return updated;
  };

  const deletePrompt = async (id: string) => {
    await promptsAPI.delete(id);
    setPrompts((prev) => prev.filter((p) => p.id !== id));
  };

  const activatePrompt = async (id: string) => {
    const activated = await promptsAPI.activate(id);
    // 동일 에이전트의 다른 프롬프트는 isActive=false, 활성화된 프롬프트만 true로 반영
    setPrompts((prev) =>
      prev.map((p) => {
        if (p.agentId !== activated.agentId) return p;
        return { ...p, isActive: p.id === id };
      }),
    );
    return activated;
  };

  return {
    prompts,
    loading,
    error,
    refetch: fetchPrompts,
    createPrompt,
    updatePrompt,
    deletePrompt,
    activatePrompt,
  };
}
