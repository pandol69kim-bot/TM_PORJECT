'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { fetchDashboardData } from '@/store/slices/dashboardSlice';
import { KPICard } from '@/components/dashboard/KPICard';
import { RevenueChart } from '@/components/dashboard/RevenueChart';
import { AIInsightsSummary } from '@/components/dashboard/AIInsightsSummary';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { QuickActions } from '@/components/dashboard/QuickActions';
import type { ActivityItem } from '@/components/dashboard/RecentActivity';

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { data, loading, error } = useAppSelector((state) => state.dashboard);

  useEffect(() => {
    dispatch(fetchDashboardData());
  }, [dispatch]);

  // 캠페인 상태를 RecentActivity 형식으로 변환
  const campaignActivities: ActivityItem[] = data
    ? Object.entries(data.campaigns.byStatus).map(([status, count], i) => ({
        id: String(i),
        label: `캠페인 ${count}개`,
        status,
        statusColor:
          status === 'active' ? 'green'
          : status === 'draft' ? 'gray'
          : status === 'completed' ? 'blue'
          : status === 'paused' ? 'yellow'
          : 'red',
      }))
    : [];

  // 차트용 고객 세그먼트 데이터
  const segmentChartData = data
    ? Object.entries(data.customers.bySegment).map(([name, value]) => ({ name, value }))
    : [];

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
        데이터를 불러오지 못했습니다: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">대시보드</h1>

      {/* KPI 카드 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="전체 고객" value={loading ? '-' : (data?.customers.total ?? 0)} color="blue" />
        <KPICard title="전체 캠페인" value={loading ? '-' : (data?.campaigns.total ?? 0)} color="green" />
        <KPICard title="전체 업무" value={loading ? '-' : (data?.tasks.total ?? 0)} color="yellow" />
        <KPICard title="AI 인사이트" value={loading ? '-' : (data?.recentInsights.length ?? 0)} color="purple" />
      </div>

      {/* 차트 + 빠른 실행 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <RevenueChart
            data={segmentChartData}
            type="bar"
            title="고객 세그먼트 분포"
            label="고객 수"
          />
        </div>
        <QuickActions />
      </div>

      {/* AI 인사이트 + 최근 활동 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AIInsightsSummary insights={data?.recentInsights ?? []} />
        <RecentActivity items={campaignActivities} title="캠페인 현황" />
      </div>
    </div>
  );
}
