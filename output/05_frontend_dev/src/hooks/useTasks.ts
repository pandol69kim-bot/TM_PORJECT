import { useState, useEffect, useCallback } from 'react';
import { operationsAPI, Task } from '@/lib/api/operations';

export function useTasks(filters?: { status?: string; priority?: string }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await operationsAPI.getTasks({ ...filters, limit: 100 });
      setTasks(res.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : '업무를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters?.status, filters?.priority]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = async (data: Parameters<typeof operationsAPI.createTask>[0]) => {
    const task = await operationsAPI.createTask(data);
    setTasks((prev) => [task, ...prev]);
    return task;
  };

  const updateTask = async (id: string, data: Partial<Task>) => {
    const updated = await operationsAPI.updateTask(id, data);
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    return updated;
  };

  const deleteTask = async (id: string) => {
    await operationsAPI.deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  return { tasks, loading, error, refetch: fetchTasks, createTask, updateTask, deleteTask };
}
