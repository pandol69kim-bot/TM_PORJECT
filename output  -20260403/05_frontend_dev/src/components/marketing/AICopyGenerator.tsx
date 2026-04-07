'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { marketingAPI, AICopy } from '@/lib/api/marketing';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';

const schema = z.object({
  product: z.string().min(1, '제품/서비스명을 입력하세요'),
  targetAudience: z.string().min(1, '타겟 고객을 입력하세요'),
  channels: z.string().min(1, '채널을 입력하세요'),
});

type FormData = z.infer<typeof schema>;

const channelLabel: Record<string, string> = {
  sns: 'SNS',
  email: '이메일',
  search_ad: '검색 광고',
  display: '디스플레이',
  sms: 'SMS',
};

interface AICopyGeneratorProps {
  open: boolean;
  onClose: () => void;
}

export function AICopyGenerator({ open, onClose }: AICopyGeneratorProps) {
  const [copies, setCopies] = useState<AICopy[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const handleClose = () => {
    reset();
    setCopies([]);
    setError(null);
    onClose();
  };

  const onFormSubmit = async (data: FormData) => {
    setError(null);
    try {
      const channels = data.channels.split(',').map((c) => c.trim()).filter(Boolean);
      const result = await marketingAPI.generateAICopy({
        product: data.product,
        targetAudience: data.targetAudience,
        channels,
      });
      const copiesList = result.copies ?? [];
      if (copiesList.length === 0 && result.rawContent) {
        setCopies([{ channel: '일반', content: result.rawContent }]);
      } else {
        setCopies(copiesList);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : '문구 생성에 실패했습니다. 다시 시도해주세요.');
    }
  };

  const handleCopy = async (text: string, idx: number) => {
    await navigator.clipboard.writeText(text);
    setCopied(idx);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <Modal open={open} onClose={handleClose} title="AI 광고 문구 생성" size="lg">
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-3">
        <Input
          label="제품/서비스명"
          id="product"
          {...register('product')}
          error={errors.product?.message}
          placeholder="예: 스마트 업무 관리 앱"
        />
        <Input
          label="타겟 고객"
          id="targetAudience"
          {...register('targetAudience')}
          error={errors.targetAudience?.message}
          placeholder="예: 1인 창업자, 소상공인"
        />
        <Input
          label="채널 (쉼표 구분)"
          id="channels"
          {...register('channels')}
          error={errors.channels?.message}
          placeholder="예: sns, email, search_ad"
        />

        {error && (
          <div className="p-2 bg-red-50 border border-red-200 rounded text-red-700 text-xs">{error}</div>
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={handleClose}>닫기</Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>문구 생성</Button>
        </div>
      </form>

      {copies.length > 0 && (
        <div className="mt-5 space-y-3">
          <p className="text-sm font-semibold text-gray-700">생성된 광고 문구 ({copies.length}개)</p>
          {copies.map((copy, idx) => (
            <div key={idx} className="bg-gray-50 rounded-lg border border-gray-200 p-3 space-y-2">
              {/* 채널 뱃지 */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">
                  {channelLabel[copy.channel] ?? copy.channel}
                </span>
                <button
                  onClick={() => handleCopy(copy.content, idx)}
                  className="text-xs text-blue-600 hover:underline"
                >
                  {copied === idx ? '✓ 복사됨' : '복사'}
                </button>
              </div>

              {/* 문구 본문 */}
              <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">{copy.content}</p>

              {/* 해시태그 */}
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
    </Modal>
  );
}
