'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Task } from '@/lib/api/operations';

const schema = z.object({
  title: z.string().min(1, '제목을 입력하세요.'),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']),
  dueDate: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface AddTaskModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: FormData) => Promise<void>;
  editTask?: Task | null;
}

const priorityOptions = [
  { value: 'low', label: '낮음' },
  { value: 'medium', label: '보통' },
  { value: 'high', label: '높음' },
];

export function AddTaskModal({ open, onClose, onSubmit, editTask }: AddTaskModalProps) {
  const { register, handleSubmit, setValue, watch, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: editTask
      ? { title: editTask.title, description: editTask.description, priority: editTask.priority }
      : { priority: 'medium' },
  });

  const priority = watch('priority');

  // 수정 모드 전환 시 폼 값 갱신
  useEffect(() => {
    if (editTask) {
      reset({
        title: editTask.title,
        description: editTask.description,
        priority: editTask.priority,
        dueDate: editTask.dueDate,
      });
    } else {
      reset({ priority: 'medium' });
    }
  }, [editTask, reset]);

  const handleClose = () => {
    reset();
    onClose();
  };

  const onFormSubmit = async (data: FormData) => {
    // datetime-local 입력값("2026-04-02T15:30")을 ISO 8601("...Z")로 변환
    // 빈 문자열은 undefined로 처리 (백엔드 z.string().datetime().optional() 대응)
    const payload = {
      ...data,
      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : undefined,
    };
    await onSubmit(payload);
    reset();
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title={editTask ? '업무 수정' : '새 업무 추가'}>
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
        <Input label="제목" id="title" {...register('title')} error={errors.title?.message} placeholder="업무 제목을 입력하세요" />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">설명</label>
          <textarea
            {...register('description')}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="업무 설명 (선택)"
          />
        </div>
        <Select
          label="우선순위"
          value={priority}
          onChange={(v) => setValue('priority', v as 'low' | 'medium' | 'high')}
          options={priorityOptions}
        />
        <Input label="마감일" id="dueDate" type="datetime-local" {...register('dueDate')} />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={handleClose}>취소</Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>
            {editTask ? '수정' : '추가'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
