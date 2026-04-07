'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Campaign } from '@/lib/api/marketing';

const schema = z.object({
  title: z.string().min(1, '캠페인명을 입력하세요'),
  channel: z.enum(['email', 'sms', 'sns', 'search_ad', 'display']),
  status: z.enum(['draft', 'active', 'paused', 'completed', 'cancelled']),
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

// ISO datetime → YYYY-MM-DD (date input용)
const toDateInput = (iso?: string) => {
  if (!iso) return '';
  try { return new Date(iso).toISOString().slice(0, 10); } catch { return ''; }
};

interface EditCampaignModalProps {
  open: boolean;
  campaign: Campaign;
  onClose: () => void;
  onSubmit: (id: string, data: Partial<Campaign>) => Promise<Campaign | void>;
}

export function EditCampaignModal({ open, campaign, onClose, onSubmit }: EditCampaignModalProps) {
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    values: {
      title: campaign.title,
      channel: campaign.channel,
      status: campaign.status,
      budget: campaign.budget,
      targetAudience: campaign.targetAudience ?? '',
      startDate: toDateInput(campaign.startDate),
      endDate: toDateInput(campaign.endDate),
      content: campaign.content ?? '',
    },
  });

  const handleClose = () => {
    reset();
    setError(null);
    onClose();
  };

  const onFormSubmit = async (data: FormData) => {
    setError(null);
    try {
      const payload: Partial<Campaign> = {
        ...data,
        startDate: data.startDate ? new Date(data.startDate).toISOString() : undefined,
        endDate: data.endDate ? new Date(data.endDate).toISOString() : undefined,
      };
      await onSubmit(campaign.id, payload);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : '수정에 실패했습니다. 다시 시도해주세요.');
    }
  };

  return (
    <Modal open={open} onClose={handleClose} title="캠페인 수정" size="lg">
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <Input
              label="캠페인명"
              id="edit-title"
              {...register('title')}
              error={errors.title?.message}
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
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">상태</label>
            <select
              {...register('status')}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="draft">초안</option>
              <option value="active">진행 중</option>
              <option value="paused">일시정지</option>
              <option value="completed">완료</option>
              <option value="cancelled">취소</option>
            </select>
          </div>
          <Input
            label="예산 (원)"
            id="edit-budget"
            type="number"
            min={1}
            {...register('budget')}
            error={errors.budget?.message}
            placeholder="선택"
          />
          <Input label="시작일" id="edit-startDate" type="date" {...register('startDate')} />
          <Input label="종료일" id="edit-endDate" type="date" {...register('endDate')} />
          <div className="col-span-2">
            <Input
              label="타겟 고객"
              id="edit-targetAudience"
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
          <Button type="submit" size="sm" isLoading={isSubmitting}>저장</Button>
        </div>
      </form>
    </Modal>
  );
}
