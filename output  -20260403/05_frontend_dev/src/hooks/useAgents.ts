import { useState, useEffect } from 'react';
import { agentsAPI, Agent, AgentInput } from '@/lib/api/agents';

export function useAgents() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    agentsAPI.getList()
      .then(setAgents)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const createAgent = async (data: AgentInput): Promise<Agent> => {
    const created = await agentsAPI.create(data);
    setAgents((prev) => [...prev, created]);
    return created;
  };

  const updateAgent = async (id: string, data: Partial<AgentInput>): Promise<Agent> => {
    const updated = await agentsAPI.update(id, data);
    setAgents((prev) => prev.map((a) => (a.id === id ? updated : a)));
    return updated;
  };

  const deleteAgent = async (id: string): Promise<void> => {
    await agentsAPI.delete(id);
    setAgents((prev) => prev.filter((a) => a.id !== id));
  };

  return { agents, loading, error, createAgent, updateAgent, deleteAgent };
}
