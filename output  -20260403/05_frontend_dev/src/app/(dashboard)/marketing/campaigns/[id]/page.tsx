'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { marketingAPI, Campaign } from '@/lib/api/marketing';
import { EditCampaignModal } from '@/components/marketing/EditCampaignModal';
import { Button } from '@/components/ui/Button';

const statusLabel: Record<string, { label: string; color: string }> = {
  draft:     { label: '초안',    color: 'bg-gray-100 text-gray-600' },
  active:    { label: '진행 중', color: 'bg-green-100 text-green-700' },
  paused:    { label: '일시정지', color: 'bg-yellow-100 text-yellow-700' },
  completed: { label: '완료',    color: 'bg-blue-100 text-blue-700' },
  cancelled: { label: '취소',    color: 'bg-red-100 text-red-700' },
};

const channelLabel: Record<string, string> = {
  email: '이메일', sms: 'SMS', sns: 'SNS',
  search_ad: '검색광고', display: '디스플레이',
};

export default function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    marketingAPI.getCampaign(id)
      .then(setCampaign)
      .catch((e) => setError(e instanceof Error ? e.message : '캠페인을 불러오지 못했습니다.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async (campaignId: string, data: Partial<Campaign>) => {
    const updated = await marketingAPI.updateCampaign(campaignId, data);
    setCampaign(updated);
    setIsEditOpen(false);
  };

  const handleDelete = async () => {
    if (!campaign) return;
    if (!confirm(`"${campaign.title}" 캠페인을 삭제하시겠습니까?`)) return;
    setDeleting(true);
    try {
      await marketingAPI.deleteCampaign(campaign.id);
      router.push('/marketing');
    } catch (e) {
      alert(e instanceof Error ? e.message : '삭제에 실패했습니다.');
      setDeleting(false);
    }
  };

  if (loading) return <p className="text-sm text-gray-400">불러오는 중...</p>;
  if (error)   return <p className="text-sm text-red-500">{error}</p>;
  if (!campaign) return <p className="text-sm text-gray-400">캠페인을 찾을 수 없습니다.</p>;

  const st = statusLabel[campaign.status] ?? { label: campaign.status, color: 'bg-gray-100 text-gray-600' };
  const roi = campaign.metrics?.roi ?? (
    campaign.metrics?.spend > 0
      ? ((campaign.metrics.revenue - campaign.metrics.spend) / campaign.metrics.spend * 100).toFixed(1)
      : null
  );
  const ctr = campaign.metrics?.impressions > 0
    ? (campaign.metrics.clicks / campaign.metrics.impressions * 100).toFixed(2)
    : null;
  const cvr = campaign.metrics?.clicks > 0
    ? (campaign.metrics.conversions / campaign.metrics.clicks * 100).toFixed(2)
    : null;

  return (
    <div className="space-y-6 max-w-3xl">
      {/* 헤더 */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <Link href="/marketing" className="text-sm text-blue-600 hover:underline">← 캠페인 목록</Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-1">{campaign.title}</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${st.color}`}>{st.label}</span>
            <span className="text-xs text-gray-500">{channelLabel[campaign.channel] ?? campaign.channel}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setIsEditOpen(true)}>수정</Button>
          <Button
            size="sm"
            onClick={handleDelete}
            disabled={deleting}
            className="bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
          >
            {deleting ? '삭제 중...' : '삭제'}
          </Button>
        </div>
      </div>

      {/* 기본 정보 */}
      <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-3">
        <h2 className="text-sm font-semibold text-gray-700">기본 정보</h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
          {campaign.budget != null && (
            <>
              <dt className="text-gray-500">예산</dt>
              <dd className="text-gray-900 font-medium">{campaign.budget.toLocaleString()}원</dd>
            </>
          )}
          {campaign.targetAudience && (
            <>
              <dt className="text-gray-500">타겟 고객</dt>
              <dd className="text-gray-900">{campaign.targetAudience}</dd>
            </>
          )}
          {campaign.startDate && (
            <>
              <dt className="text-gray-500">시작일</dt>
              <dd className="text-gray-900">{new Date(campaign.startDate).toLocaleDateString('ko-KR')}</dd>
            </>
          )}
          {campaign.endDate && (
            <>
              <dt className="text-gray-500">종료일</dt>
              <dd className="text-gray-900">{new Date(campaign.endDate).toLocaleDateString('ko-KR')}</dd>
            </>
          )}
          <dt className="text-gray-500">생성일</dt>
          <dd className="text-gray-900">{new Date(campaign.createdAt).toLocaleDateString('ko-KR')}</dd>
        </dl>
        {campaign.content && (
          <div className="pt-2 border-t border-gray-100">
            <p className="text-xs text-gray-500 mb-1 font-medium">광고 내용</p>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{campaign.content}</p>
          </div>
        )}
      </div>

      {/* 성과 지표 */}
      <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-3">
        <h2 className="text-sm font-semibold text-gray-700">성과 지표</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: '노출수',   value: campaign.metrics?.impressions?.toLocaleString() ?? '0' },
            { label: '클릭수',   value: campaign.metrics?.clicks?.toLocaleString() ?? '0' },
            { label: '전환수',   value: campaign.metrics?.conversions?.toLocaleString() ?? '0' },
            { label: '광고비',   value: campaign.metrics?.spend ? `${campaign.metrics.spend.toLocaleString()}원` : '-' },
            { label: '매출',     value: campaign.metrics?.revenue ? `${campaign.metrics.revenue.toLocaleString()}원` : '-' },
            { label: 'ROI',      value: roi != null ? `${roi}%` : '-' },
            { label: 'CTR',      value: ctr != null ? `${ctr}%` : '-' },
            { label: '전환율',   value: cvr != null ? `${cvr}%` : '-' },
          ].map((m) => (
            <div key={m.label} className="bg-gray-50 rounded-lg p-3 text-center">
              <p className="text-xs text-gray-400 mb-1">{m.label}</p>
              <p className="text-base font-semibold text-gray-800">{m.value}</p>
            </div>
          ))}
        </div>
      </div>

      {campaign && (
        <EditCampaignModal
          open={isEditOpen}
          campaign={campaign}
          onClose={() => setIsEditOpen(false)}
          onSubmit={handleUpdate}
        />
      )}
    </div>
  );
}
