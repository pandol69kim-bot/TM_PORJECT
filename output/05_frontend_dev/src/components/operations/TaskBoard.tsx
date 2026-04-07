'use client';

import { useState } from 'react';
import axios from 'axios';
import { useTasks } from '@/hooks/useTasks';
import { operationsAPI, Task, PrioritizedTask } from '@/lib/api/operations';
import { Button } from '@/components/ui/Button';
import { TaskColumn } from './TaskColumn';
import { AddTaskModal } from './AddTaskModal';

const COLUMNS: { status: Task['status']; title: string; color: string }[] = [
  { status: 'todo', title: '할 일', color: 'bg-gray-400' },
  { status: 'in_progress', title: '진행 중', color: 'bg-blue-400' },
  { status: 'done', title: '완료', color: 'bg-green-400' },
];

export function TaskBoard() {
  const { tasks, loading, error, createTask, updateTask, deleteTask } = useTasks();
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [aiPriorities, setAiPriorities] = useState<Record<string, string>>({});
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleAIPrioritize = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const result = await operationsAPI.prioritizeTasks();

      // 할일 상태 업무가 없어 추천 결과가 없을 때 피드백
      if (result.prioritizedTasks.length === 0) {
        setAiError('할 일 상태의 업무가 없어 우선순위를 추천할 수 없습니다.');
        return;
      }

      const map: Record<string, string> = {};
      result.prioritizedTasks.forEach((pt: PrioritizedTask) => {
        map[pt.id] = pt.priority;
      });
      setAiPriorities(map);
    } catch (e) {
      // AxiosError면 서버가 반환한 메시지를 우선 사용
      if (axios.isAxiosError(e)) {
        setAiError(e.response?.data?.error?.message ?? e.message);
      } else {
        setAiError(e instanceof Error ? e.message : 'AI 추천 실패');
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleStatusChange = async (id: string, status: Task['status']) => {
    await updateTask(id, { status });
  };

  const handleEdit = (task: Task) => {
    setEditTask(task);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setEditTask(null);
    setModalOpen(false);
  };

  const handleSubmit = async (data: { title: string; description?: string; priority: 'low' | 'medium' | 'high'; dueDate?: string }) => {
    if (editTask) {
      await updateTask(editTask.id, data);
    } else {
      await createTask({ ...data, tags: [] });
    }
  };

  if (error) return <p className="text-sm text-red-600">{error}</p>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={() => { setEditTask(null); setModalOpen(true); }}>
          + 새 업무
        </Button>
        <Button size="sm" variant="secondary" isLoading={aiLoading} onClick={handleAIPrioritize}>
          AI 우선순위 추천
        </Button>
        {Object.keys(aiPriorities).length > 0 && (
          <button onClick={() => setAiPriorities({})} className="text-xs text-gray-400 hover:text-gray-600">
            추천 초기화
          </button>
        )}
      </div>

      {aiError && <p className="text-xs text-red-500">{aiError}</p>}

      {loading ? (
        <p className="text-sm text-gray-400">불러오는 중...</p>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {COLUMNS.map((col) => (
            <TaskColumn
              key={col.status}
              title={col.title}
              status={col.status}
              color={col.color}
              tasks={tasks.filter((t) => t.status === col.status)}
              aiPriorities={aiPriorities}
              onStatusChange={handleStatusChange}
              onEdit={handleEdit}
              onDelete={deleteTask}
            />
          ))}
        </div>
      )}

      <AddTaskModal
        open={modalOpen}
        onClose={handleModalClose}
        onSubmit={handleSubmit}
        editTask={editTask}
      />
    </div>
  );
}
