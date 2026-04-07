'use client';

import { Task } from '@/lib/api/operations';

interface TaskCardProps {
  task: Task;
  aiPriority?: string;
  onStatusChange: (id: string, status: Task['status']) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const priorityColors = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low: 'bg-gray-100 text-gray-600',
};

const priorityLabels = { high: '높음', medium: '보통', low: '낮음' };

// 아이젠하워 매트릭스 기반 AI 우선순위 한글 레이블
const aiPriorityLabels: Record<string, string> = {
  urgent_important: '긴급+중요',
  important:        '중요',
  urgent:           '긴급',
  neither:          '나중에',
};

const nextStatus: Record<Task['status'], Task['status']> = {
  todo: 'in_progress',
  in_progress: 'done',
  done: 'todo',
  cancelled: 'todo',
};

export function TaskCard({ task, aiPriority, onStatusChange, onEdit, onDelete }: TaskCardProps) {
  return (
    <div className={`bg-white rounded-lg border p-3 shadow-sm space-y-2 ${aiPriority === 'urgent_important' ? 'border-red-300' : 'border-gray-200'}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-gray-800 line-clamp-2">{task.title}</p>
        <span className={`text-xs px-1.5 py-0.5 rounded-full shrink-0 font-medium ${priorityColors[task.priority]}`}>
          {priorityLabels[task.priority]}
        </span>
      </div>

      {task.description && (
        <p className="text-xs text-gray-500 line-clamp-2">{task.description}</p>
      )}

      {aiPriority && (
        <div className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
          AI 추천: {aiPriorityLabels[aiPriority] ?? aiPriority}
        </div>
      )}

      {task.dueDate && (
        <p className="text-xs text-gray-400">
          마감: {new Date(task.dueDate).toLocaleDateString('ko-KR')}
        </p>
      )}

      <div className="flex items-center gap-1 pt-1">
        <button
          onClick={() => onStatusChange(task.id, nextStatus[task.status])}
          className="text-xs text-blue-600 hover:underline"
        >
          {task.status === 'done' ? '되돌리기' : '다음 단계'}
        </button>
        <span className="text-gray-300">·</span>
        <button onClick={() => onEdit(task)} className="text-xs text-gray-500 hover:underline">수정</button>
        <span className="text-gray-300">·</span>
        <button onClick={() => onDelete(task.id)} className="text-xs text-red-500 hover:underline">삭제</button>
      </div>
    </div>
  );
}
