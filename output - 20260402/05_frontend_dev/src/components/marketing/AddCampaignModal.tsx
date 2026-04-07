'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const schema = z.object({
  title: z.string().min(1, '캠페인명을 입력하세요'),
  channel: z.enum(['email', 'sms', 'sns', 'search_ad', 'display']),
  budget: z.preprocess(
    (val) => (val === '' || val === undefined || val === null ? undefined : Number(val)),
    z.number().positive('예산은 양수로 입력하세요').optional(),
  ),
  targetAudience: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  content: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface AddCampaignModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: FormData & { startDate?: string; endDate?: string }) => Promise<void>;
}

export function AddCampaignModal({ open, onClose, onSubmit }: AddCampaignModalProps) {
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { channel: 'sns' },
  });

  const handleClose = () => {
    reset();
    setError(null);
    onClose();
  };

  const onFormSubmit = async (data: FormData) => {
    setError(null);
    try {
      // <input type="date"> → "YYYY-MM-DD" 형식을 ISO 8601 datetime으로 변환
      const payload = {
        ...data,
        startDate: data.startDate ? new Date(data.startDate).toISOString() : undefined,
        endDate: data.endDate ? new Date(data.endDate).toISOString() : undefined,
      };
      await onSubmit(payload);
      reset();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : '캠페인 생성에 실패했습니다. 다시 시도해주세요.');
    }
  };

  return (
    <Modal open={open} onClose={handleClose} title="새 캠페인 생성" size="lg">
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <Input
              label="캠페인명"
              id="title"
              {...register('title')}
              error={errors.title?.message}
              placeholder="캠페인명"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">채널</label>
            <select
              {...register('channel')}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="sns">SNS</option>
              <option value="email">이메일</option>
              <option value="sms">SMS</option>
              <option value="search_ad">검색광고</option>
              <option value="display">디스플레이</option>
            </select>
          </div>
          <Input
            label="예산 (원)"
            id="budget"
            type="number"
            min={1}
            {...register('budget')}
            error={errors.budget?.message}
            placeholder="선택"
          />
          <Input label="시작일" id="startDate" type="date" {...register('startDate')} />
          <Input label="종료일" id="endDate" type="date" {...register('endDate')} />
          <div className="col-span-2">
            <Input
              label="타겟 고객"
              id="targetAudience"
              {...register('targetAudience')}
              placeholder="예: 30대 직장인"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">광고 내용 (선택)</label>
            <textarea
              {...register('content')}
              rows={3}
              placeholder="광고 문구 또는 내용"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>
        </div>

        {error && (
          <div className="p-2 bg-red-50 border border-red-200 rounded text-red-700 text-xs">{error}</div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" size="sm" onClick={handleClose}>취소</Button>
          <Button type="submit" size="sm" loading={isSubmitting}>생성</Button>
        </div>
      </form>
    </Modal>
  );
}
