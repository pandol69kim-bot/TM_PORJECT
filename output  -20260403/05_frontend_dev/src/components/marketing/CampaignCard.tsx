'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Campaign } from '@/lib/api/marketing';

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

interface CampaignCardProps {
  campaign: Campaign;
  onEdit: (campaign: Campaign) => void;
  onDelete: (id: string) => Promise<void>;
}

export function CampaignCard({ campaign, onEdit, onDelete }: CampaignCardProps) {
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const st = statusLabel[campaign.status] ?? { label: campaign.status, color: 'bg-gray-100 text-gray-600' };
  const roi = campaign.metrics?.roi ?? (
    campaign.metrics?.spend > 0
      ? ((campaign.metrics.revenue - campaign.metrics.spend) / campaign.metrics.spend * 100).toFixed(1)
      : null
  );

  const handleDelete = async () => {
    if (!confirm(`"${campaign.title}" 캠페인을 삭제하시겠습니까?`)) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await onDelete(campaign.id);
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : '삭제에 실패했습니다.');
      setDeleting(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors space-y-3">
      {/* 헤더 */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">{campaign.title}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${st.color}`}>{st.label}</span>
            <span className="text-xs text-gray-400">{channelLabel[campaign.channel] ?? campaign.channel}</span>
            {campaign.budget && (
              <span className="text-xs text-gray-400">{campaign.budget.toLocaleString()}원</span>
            )}
          </div>
        </div>
      </div>

      {/* 지표 */}
      <div className="grid grid-cols-4 gap-2 text-center">
        {[
          { label: '노출', value: campaign.metrics?.impressions?.toLocaleString() ?? '0' },
          { label: '클릭', value: campaign.metrics?.clicks?.toLocaleString() ?? '0' },
          { label: '전환', value: campaign.metrics?.conversions?.toLocaleString() ?? '0' },
          { label: 'ROI',  value: roi != null ? `${roi}%` : '-' },
        ].map((m) => (
          <div key={m.label} className="bg-gray-50 rounded p-1.5">
            <p className="text-xs text-gray-400">{m.label}</p>
            <p className="text-sm font-semibold text-gray-800">{m.value}</p>
          </div>
        ))}
      </div>

      {/* 타겟·내용 요약 */}
      {campaign.targetAudience && (
        <p className="text-xs text-gray-500 line-clamp-1">
          <span className="font-medium">타겟:</span> {campaign.targetAudience}
        </p>
      )}

      {/* 액션 */}
      {deleteError && (
        <p className="text-xs text-red-500">{deleteError}</p>
      )}
      <div className="flex items-center justify-between pt-1 border-t border-gray-100">
        <Link
          href={`/marketing/campaigns/${campaign.id}`}
          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
        >
          상세보기 →
        </Link>
        <div className="flex gap-3">
          <button
            onClick={() => onEdit(campaign)}
            className="text-xs text-gray-500 hover:text-gray-800"
          >
            수정
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="text-xs text-red-400 hover:text-red-600 disabled:opacity-50"
          >
            {deleting ? '삭제 중...' : '삭제'}
          </button>
        </div>
      </div>
    </div>
  );
}
