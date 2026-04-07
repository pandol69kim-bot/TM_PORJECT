'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { shortsAPI, ShortsContent } from '@/lib/api/shorts';

const styleLabel: Record<string, string> = {
  informative: '정보형',
  entertaining: '오락형',
  promotional: '홍보형',
};

export default function ShortsDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();

  const [item, setItem] = useState<ShortsContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // 수정 상태
  const [editTitle, setEditTitle] = useState('');
  const [editScript, setEditScript] = useState('');
  const [editHashtags, setEditHashtags] = useState('');
  const [editThumbnail, setEditThumbnail] = useState('');
  const [editCta, setEditCta] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await shortsAPI.getItem(id);
        setItem(data);
        setEditTitle(data.title);
        setEditScript(data.script);
        setEditHashtags(data.hashtags.map((t) => (t.startsWith('#') ? t : `#${t}`)).join(' '));
        setEditThumbnail(data.thumbnailText);
        setEditCta(data.callToAction);
      } catch (e) {
        setError(e instanceof Error ? e.message : '불러오기에 실패했습니다.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleSave = async () => {
    if (!item) return;
    setSaving(true);
    setSaveSuccess(false);
    try {
      const hashtags = editHashtags.split(/[\s,]+/).filter(Boolean);
      const updated = await shortsAPI.update(id, {
        title: editTitle,
        script: editScript,
        hashtags,
        thumbnailText: editThumbnail,
        callToAction: editCta,
      });
      setItem(updated);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (e) {
      setError(e instanceof Error ? e.message : '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('이 쇼츠를 삭제하시겠습니까?')) return;
    setDeleting(true);
    try {
      await shortsAPI.delete(id);
      router.push('/shorts');
    } catch (e) {
      setError(e instanceof Error ? e.message : '삭제에 실패했습니다.');
      setDeleting(false);
    }
  };

  if (loading) return <p className="text-sm text-gray-400">불러오는 중...</p>;
  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (!item) return null;

  return (
    <div className="max-w-2xl space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">쇼츠 상세</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {styleLabel[item.style]} · {item.duration}초 · 타겟: {item.targetAudience}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => router.push('/shorts')}>목록</Button>
          <Button variant="danger" size="sm" isLoading={deleting} onClick={handleDelete}>삭제</Button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-green-50 border border-green-200 rounded text-green-700 text-sm">
          저장되었습니다.
        </div>
      )}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">{error}</div>
      )}

      {/* 제목 수정 */}
      <Card title="쇼츠 제목">
        <input
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </Card>

      {/* 썸네일 + CTA */}
      <div className="grid grid-cols-2 gap-3">
        <Card title="썸네일 문구">
          <input
            type="text"
            value={editThumbnail}
            onChange={(e) => setEditThumbnail(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </Card>
        <Card title="CTA 문구">
          <input
            type="text"
            value={editCta}
            onChange={(e) => setEditCta(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </Card>
      </div>

      {/* 장면별 스크립트 (읽기 전용 표시) */}
      {item.scenes && item.scenes.length > 0 && (
        <Card title={`장면별 스크립트 (${item.scenes.length}장면)`}>
          <div className="space-y-3">
            {item.scenes.map((scene) => (
              <div key={scene.order} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  {scene.order}
                </div>
                <div className="flex-1 space-y-1">
                  <span className="text-xs text-gray-400">{scene.duration}초</span>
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

      {/* 전체 스크립트 수정 */}
      <Card title="전체 스크립트">
        <textarea
          value={editScript}
          onChange={(e) => setEditScript(e.target.value)}
          rows={8}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </Card>

      {/* 해시태그 수정 */}
      <Card title="해시태그">
        <input
          type="text"
          value={editHashtags}
          onChange={(e) => setEditHashtags(e.target.value)}
          placeholder="#태그1 #태그2 #태그3"
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <p className="text-xs text-gray-400 mt-1">공백 또는 쉼표로 구분하세요</p>
      </Card>

      {/* 저장 */}
      <Button isLoading={saving} onClick={handleSave} className="w-full">
        변경사항 저장
      </Button>
    </div>
  );
}
