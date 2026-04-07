'use client';

import { useState } from 'react';
import { useCampaigns } from '@/hooks/useCampaigns';
import { Campaign } from '@/lib/api/marketing';
import { CampaignCard } from '@/components/marketing/CampaignCard';
import { AddCampaignModal } from '@/components/marketing/AddCampaignModal';
import { EditCampaignModal } from '@/components/marketing/EditCampaignModal';
import { AICopyGenerator } from '@/components/marketing/AICopyGenerator';
import { Button } from '@/components/ui/Button';

const statusFilters = [
  { value: '', label: '전체' },
  { value: 'draft', label: '초안' },
  { value: 'active', label: '진행 중' },
  { value: 'paused', label: '일시정지' },
  { value: 'completed', label: '완료' },
];

const channelFilters = [
  { value: '', label: '전체 채널' },
  { value: 'sns', label: 'SNS' },
  { value: 'email', label: '이메일' },
  { value: 'sms', label: 'SMS' },
  { value: 'search_ad', label: '검색광고' },
  { value: 'display', label: '디스플레이' },
];

export default function MarketingPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [channelFilter, setChannelFilter] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCopyGenOpen, setIsCopyGenOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);

  const { campaigns, loading, error, createCampaign, updateCampaign, deleteCampaign } = useCampaigns({
    status: statusFilter || undefined,
    channel: channelFilter || undefined,
  });

  if (error) return <p className="text-sm text-red-600">{error}</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold text-gray-900">마케팅 캠페인</h1>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setIsCopyGenOpen(true)}>AI 광고 문구 생성</Button>
          <Button size="sm" onClick={() => setIsAddModalOpen(true)}>+ 새 캠페인</Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex gap-1">
          {statusFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors ${
                statusFilter === f.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {channelFilters.map((f) => (
            <option key={f.value} value={f.value}>{f.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">불러오는 중...</p>
      ) : campaigns.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-lg">
          <p className="text-sm text-gray-400 mb-3">등록된 캠페인이 없습니다.</p>
          <Button size="sm" onClick={() => setIsAddModalOpen(true)}>첫 번째 캠페인 생성</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {campaigns.map((campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              onEdit={setEditingCampaign}
              onDelete={deleteCampaign}
            />
          ))}
        </div>
      )}

      <AddCampaignModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={async (data) => { await createCampaign(data); }}
      />

      {editingCampaign && (
        <EditCampaignModal
          open={true}
          campaign={editingCampaign}
          onClose={() => setEditingCampaign(null)}
          onSubmit={updateCampaign}
        />
      )}

      <AICopyGenerator
        open={isCopyGenOpen}
        onClose={() => setIsCopyGenOpen(false)}
      />
    </div>
  );
}
