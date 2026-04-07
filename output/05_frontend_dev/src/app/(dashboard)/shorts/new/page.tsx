'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { shortsAPI, ShortsGenerateResult } from '@/lib/api/shorts';

// duration은 라디오 버튼 value가 string으로 들어올 수 있으므로 preprocess로 숫자 변환
const schema = z.object({
  topic: z.string().min(1, '주제를 입력하세요'),
  targetAudience: z.string().min(1, '타겟 고객을 입력하세요'),
  duration: z.preprocess(
    (v) => (typeof v === 'string' ? Number(v) : v),
    z.union([z.literal(15), z.literal(30), z.literal(60)]),
  ),
  style: z.enum(['informative', 'entertaining', 'promotional']),
});

type FormData = z.infer<typeof schema>;

const styleOptions = [
  { value: 'informative', label: '정보형', desc: '유용한 정보와 인사이트 제공' },
  { value: 'entertaining', label: '오락형', desc: '재미있고 흥미로운 콘텐츠' },
  { value: 'promotional', label: '홍보형', desc: '제품 또는 서비스 홍보' },
] as const;

export default function NewShortsPage() {
  const router = useRouter();
  const [result, setResult] = useState<ShortsGenerateResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formSnapshot, setFormSnapshot] = useState<FormData | null>(null);
  const [showJson, setShowJson] = useState(false);
  const [copied, setCopied] = useState(false);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { duration: 30 as const, style: 'informative' as const },
  });

  const watchedStyle = watch('style');
  const watchedDuration = Number(watch('duration'));

  const extractError = (e: unknown, fallback: string) => {
    if (axios.isAxiosError(e)) return e.response?.data?.error?.message ?? e.message;
    if (e instanceof Error) return e.message;
    return fallback;
  };

  const onSubmit = async (data: FormData) => {
    setError(null);
    setResult(null);
    try {
      const res = await shortsAPI.generate(data);
      // AI 응답의 배열 필드가 null로 올 경우 빈 배열로 보정
      setResult({
        ...res,
        scenes: res.scenes ?? [],
        hashtags: res.hashtags ?? [],
      });
      setFormSnapshot(data);
    } catch (e) {
      setError(extractError(e, 'AI 생성에 실패했습니다. 다시 시도해주세요.'));
    }
  };

  const handleSave = async () => {
    if (!result || !formSnapshot) return;
    setSaving(true);
    try {
      const saved = await shortsAPI.save({
        topic: formSnapshot.topic,
        targetAudience: formSnapshot.targetAudience,
        duration: formSnapshot.duration,
        style: formSnapshot.style,
        title: result.title,
        script: result.script,
        scenes: result.scenes ?? [],
        hashtags: result.hashtags ?? [],
        thumbnailText: result.thumbnailText ?? '',
        callToAction: result.callToAction ?? '',
      });
      router.push(`/shorts/${saved.id}`);
    } catch (e) {
      setError(extractError(e, '저장에 실패했습니다.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">새 유튜브 쇼츠 생성</h1>
        <Button variant="secondary" size="sm" onClick={() => router.push('/shorts')}>목록으로</Button>
      </div>

      {/* 입력 폼 */}
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="주제"
            id="topic"
            {...register('topic')}
            error={errors.topic?.message}
            placeholder="예: 1인 창업자가 꼭 알아야 할 시간 관리 꿀팁"
          />
          <Input
            label="타겟 고객"
            id="targetAudience"
            {...register('targetAudience')}
            error={errors.targetAudience?.message}
            placeholder="예: 20~30대 예비 창업자"
          />

          {/* 영상 길이 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">영상 길이</label>
            <div className="flex gap-2">
              {([15, 30, 60] as const).map((sec) => (
                <label key={sec} className="flex-1">
                  <input type="radio" value={sec} {...register('duration')} className="sr-only" />
                  <div className={`text-center py-2 rounded-lg border cursor-pointer text-sm font-medium transition-colors
                    ${watchedDuration === sec
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 text-gray-600 hover:border-blue-300'}`}>
                    {sec}초
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* 콘텐츠 스타일 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">콘텐츠 스타일</label>
            <div className="grid grid-cols-3 gap-2">
              {styleOptions.map((opt) => (
                <label key={opt.value} className="cursor-pointer">
                  <input type="radio" value={opt.value} {...register('style')} className="sr-only" />
                  <div className={`p-3 rounded-lg border text-center transition-colors
                    ${watchedStyle === opt.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'}`}>
                    <p className={`text-sm font-medium ${watchedStyle === opt.value ? 'text-blue-700' : 'text-gray-700'}`}>
                      {opt.label}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">{error}</div>
          )}

          <Button type="submit" isLoading={isSubmitting} className="w-full">
            ✦ AI 쇼츠 콘텐츠 생성
          </Button>
        </form>
      </Card>

      {/* 생성 결과 */}
      {result && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">생성 결과</h2>
            <Button size="sm" isLoading={saving} onClick={handleSave}>저장하기</Button>
          </div>

          {/* 제목 */}
          <Card title="쇼츠 제목">
            <p className="text-base font-medium text-gray-900">{result.title}</p>
          </Card>

          {/* 썸네일 + CTA */}
          <div className="grid grid-cols-2 gap-3">
            <Card title="썸네일 문구">
              <p className="text-sm text-gray-800 font-medium">{result.thumbnailText}</p>
            </Card>
            <Card title="CTA 문구">
              <p className="text-sm text-gray-800">{result.callToAction}</p>
            </Card>
          </div>

          {/* 장면별 스크립트 */}
          {result.scenes.length > 0 && (
            <Card title={`장면별 스크립트 (${result.scenes.length}장면)`}>
              <div className="space-y-3">
                {result.scenes.map((scene) => (
                  <div key={scene.order} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {scene.order}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">{scene.duration}초</span>
                      </div>
                      <p className="text-sm text-gray-800 leading-relaxed">{scene.narration}</p>
                      {scene.visualNote && (
                        <p className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                          📽 {scene.visualNote}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* 전체 스크립트 */}
          <Card title="전체 스크립트">
            <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{result.script}</p>
          </Card>

          {/* 해시태그 */}
          {result.hashtags.length > 0 && (
            <Card title="해시태그">
              <div className="flex flex-wrap gap-2">
                {result.hashtags.map((tag, i) => (
                  <span key={i} className="text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    {tag.startsWith('#') ? tag : `#${tag}`}
                  </span>
                ))}
              </div>
            </Card>
          )}

          {/* JSON 결과 보기 */}
          <Card>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">JSON 결과 보기</span>
              <button
                type="button"
                onClick={() => setShowJson((v) => !v)}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
              >
                {showJson ? '접기 ▲' : '펼치기 ▼'}
              </button>
            </div>
            {showJson && (
              <div className="mt-3">
                <div className="flex justify-end mb-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(result, null, 2));
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="text-xs px-3 py-1 rounded border border-gray-300 bg-white hover:bg-gray-50 text-gray-600 transition-colors"
                  >
                    {copied ? '✓ 복사됨' : '복사'}
                  </button>
                </div>
                <pre className="bg-gray-900 text-green-400 text-xs rounded-lg p-4 overflow-x-auto max-h-96 overflow-y-auto leading-relaxed">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </div>
            )}
          </Card>

          <Button size="sm" isLoading={saving} onClick={handleSave} className="w-full">
            저장하기
          </Button>
        </div>
      )}
    </div>
  );
}
