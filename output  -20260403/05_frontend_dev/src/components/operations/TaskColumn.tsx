import { Task } from '@/lib/api/operations';
import { TaskCard } from './TaskCard';

interface TaskColumnProps {
  title: string;
  status: Task['status'];
  tasks: Task[];
  aiPriorities: Record<string, string>;
  onStatusChange: (id: string, status: Task['status']) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  color: string;
}

export function TaskColumn({ title, tasks, status, aiPriorities, onStatusChange, onEdit, onDelete, color }: TaskColumnProps) {
  return (
    <div className="flex-1 min-w-[220px]">
      <div className={`flex items-center gap-2 mb-3 px-1`}>
        <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
        <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">
          {tasks.length}
        </span>
      </div>
      <div className="space-y-2 min-h-[80px]">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            aiPriority={aiPriorities[task.id]}
            onStatusChange={onStatusChange}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
        {tasks.length === 0 && (
          <div className="border-2 border-dashed border-gray-200 rounded-lg h-16 flex items-center justify-center">
            <p className="text-xs text-gray-400">없음</p>
          </div>
        )}
      </div>
    </div>
  );
}
