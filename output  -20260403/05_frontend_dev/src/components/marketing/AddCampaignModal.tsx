'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { marketingAPI, AICopy } from '@/lib/api/marketing';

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

const channelLabel: Record<string, string> = {
  sns: 'SNS', email: '이메일', sms: 'SMS', search_ad: '검색광고', display: '디스플레이',
};

interface AddCampaignModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: FormData & { startDate?: string; endDate?: string }) => Promise<void>;
}

export function AddCampaignModal({ open, onClose, onSubmit }: AddCampaignModalProps) {
  const [error, setError] = useState<string | null>(null);

  // AI 문구 생성 상태
  const [showAI, setShowAI] = useState(false);
  const [aiProduct, setAiProduct] = useState('');
  const [aiCopies, setAiCopies] = useState<AICopy[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { channel: 'sns' },
  });

  const watchedChannel = watch('channel');
  const watchedAudience = watch('targetAudience');

  const handleClose = () => {
    reset();
    setError(null);
    setShowAI(false);
    setAiProduct('');
    setAiCopies([]);
    setAiError(null);
    setSelectedIdx(null);
    onClose();
  };

  const onFormSubmit = async (data: FormData) => {
    setError(null);
    try {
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

  const handleGenerateAI = async () => {
    if (!aiProduct.trim()) { setAiError('제품/서비스명을 입력하세요.'); return; }
    setAiError(null);
    setAiLoading(true);
    setAiCopies([]);
    setSelectedIdx(null);
    try {
      const result = await marketingAPI.generateAICopy({
        product: aiProduct.trim(),
        targetAudience: watchedAudience || '일반 고객',
        channels: [watchedChannel],
      });
      const list = result.copies ?? [];
      setAiCopies(list.length > 0 ? list : [{ channel: '일반', content: result.rawContent }]);
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI 문구 생성에 실패했습니다.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyCopy = (copy: AICopy, idx: number) => {
    const text = copy.hashtags && copy.hashtags.length > 0
      ? `${copy.content}\n\n${copy.hashtags.map((t) => (t.startsWith('#') ? t : `#${t}`)).join(' ')}`
      : copy.content;
    setValue('content', text, { shouldDirty: true });
    setSelectedIdx(idx);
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

        {/* AI 광고 문구 생성 섹션 */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <button
            type="button"
            onClick={() => setShowAI((v) => !v)}
            className="w-full flex items-center justify-between px-3 py-2.5 bg-gray-50 hover:bg-gray-100 transition-colors text-sm font-medium text-gray-700"
          >
            <span className="flex items-center gap-2">
              <span className="text-purple-600">✦</span>
              AI 광고 문구 생성
              <span className="text-xs font-normal text-gray-400">채널: {channelLabel[watchedChannel] ?? watchedChannel}</span>
            </span>
            <span className="text-gray-400 text-xs">{showAI ? '▲' : '▼'}</span>
          </button>

          {showAI && (
            <div className="p-3 space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={aiProduct}
                  onChange={(e) => setAiProduct(e.target.value)}
                  placeholder="제품/서비스명 (예: 스마트 업무 관리 앱)"
                  className="flex-1 border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <Button
                  type="button"
                  size="sm"
                  isLoading={aiLoading}
                  onClick={handleGenerateAI}
                  className="shrink-0 bg-purple-600 hover:bg-purple-700 text-white border-0"
                >
                  문구 생성
                </Button>
              </div>

              {watchedAudience && (
                <p className="text-xs text-gray-400">타겟 고객 자동 적용: <span className="text-gray-600">{watchedAudience}</span></p>
              )}

              {aiError && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-2 py-1">{aiError}</p>
              )}

              {aiCopies.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-500">문구를 선택해 광고 내용에 적용하세요</p>
                  {aiCopies.map((copy, idx) => (
                    <div
                      key={idx}
                      className={`rounded-lg border p-2.5 space-y-1.5 transition-colors ${
                        selectedIdx === idx
                          ? 'border-purple-400 bg-purple-50'
                          : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">
                          {channelLabel[copy.channel] ?? copy.channel}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleApplyCopy(copy, idx)}
                          className={`text-xs font-medium px-2 py-0.5 rounded transition-colors ${
                            selectedIdx === idx
                              ? 'bg-purple-600 text-white'
                              : 'text-purple-600 hover:bg-purple-100'
                          }`}
                        >
                          {selectedIdx === idx ? '✓ 적용됨' : '적용'}
                        </button>
                      </div>
                      <p className="text-xs text-gray-700 whitespace-pre-wrap leading-relaxed">{copy.content}</p>
                      {copy.hashtags && copy.hashtags.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1 border-t border-gray-100">
                          {copy.hashtags.map((tag, i) => (
                            <span key={i} className="text-xs text-blue-500">
                              {tag.startsWith('#') ? tag : `#${tag}`}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {error && (
          <div className="p-2 bg-red-50 border border-red-200 rounded text-red-700 text-xs">{error}</div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" size="sm" onClick={handleClose}>취소</Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>생성</Button>
        </div>
      </form>
    </Modal>
  );
}
