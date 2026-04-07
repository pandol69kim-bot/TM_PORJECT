# Task 9 - 대시보드 및 비즈니스 분석 UI 구현

- **날짜:** 2026-03-31
- **상태:** 완료 (done)
- **복잡도:** 7 / 우선순위: medium
- **의존 태스크:** Task 6 (비즈니스 API), Task 8 (프론트엔드 기본 구조)

## 생성된 파일

### `src/lib/api/business.ts`
- `businessAPI.getDashboard()` — GET /business/dashboard
- `businessAPI.getMarketAnalyses()` — GET /business/market-analysis
- `businessAPI.createMarketAnalysis({ title, industry, targetMarket })` — POST
- `businessAPI.createCompetitorAnalysis({ myBusiness, competitors[] })` — POST
- `businessAPI.createFinancialForecast({ revenue[], costs[], periods[] })` — POST
- 타입: `DashboardData`, `MarketAnalysis`, `CompetitorAnalysis`, `FinancialForecast`

### `src/store/slices/dashboardSlice.ts` (9.1)
- `fetchDashboardData` createAsyncThunk — businessAPI.getDashboard 위임
- 상태: `data: DashboardData | null`, `loading`, `error`
- reducer: `clearDashboard`

### 공통 UI 컴포넌트 (9.8) — `src/components/ui/`

| 파일 | 설명 |
|------|------|
| `Button.tsx` | variant(primary/secondary/danger/ghost), size(sm/md/lg), loading 스피너 |
| `Input.tsx` | forwardRef, label, error 메시지, 에러 시 빨간 테두리 |
| `Card.tsx` | title 옵션, 상단 border-b 구분선 |
| `Modal.tsx` | Headless UI Dialog + Transition, size(sm/md/lg), 배경 오버레이 |
| `Select.tsx` | Headless UI Listbox, options[], label, placeholder |
| `Table.tsx` | columns(key/header/render), generic T, loading/emptyMessage 상태 |

### 대시보드 컴포넌트 — `src/components/dashboard/`

| 파일 | 설명 |
|------|------|
| `KPICard.tsx` (9.2) | title, value(숫자 toLocaleString), change(변화율 ▲▼), color(blue/green/yellow/purple) |
| `RevenueChart.tsx` (9.3) | Recharts LineChart/BarChart, type prop, label/label2, ResponsiveContainer |
| `AIInsightsSummary.tsx` (9.4) | 최근 인사이트 4개, 빈 상태 시 분석 생성 링크 |
| `RecentActivity.tsx` (9.4) | ActivityItem 타입 export, statusColor(green/yellow/red/gray/blue) |
| `QuickActions.tsx` (9.5) | 4개 빠른 실행 링크 (시장분석/경쟁사/재무/캠페인) |

### 대시보드 페이지 업데이트 — `src/app/(dashboard)/dashboard/page.tsx`
- `fetchDashboardData` dispatch on mount
- KPI 카드 4개 (고객/캠페인/업무/인사이트)
- 고객 세그먼트 BarChart + QuickActions 2컬럼 그리드
- AIInsightsSummary + RecentActivity(캠페인 현황) 2컬럼 그리드
- 로딩/에러 상태 처리

### 비즈니스 분석 페이지 — `src/app/(dashboard)/business/`

| 파일 | 설명 |
|------|------|
| `page.tsx` | 3개 섹션(시장/경쟁사/재무) 카드 네비게이션 |
| `market-analysis/page.tsx` (9.6) | 분석 목록 조회, 빈 상태, 카드 그리드 |
| `market-analysis/new/page.tsx` (9.6) | React Hook Form + Zod, AI 분석 결과 인라인 표시 (trends BarChart, 기회/위협 목록) |
| `competitor/page.tsx` (9.7) | 경쟁사 쉼표 구분 입력, SWOT 4분면 컬러 카드, 전략 추천 목록 |
| `financial/page.tsx` (9.7) | 매출/비용 쉼표 입력, 예측 Line 차트(매출 vs 비용), 손익분기점 + 인사이트 |

## 수정된 파일

### `src/store/index.ts`
- `dashboardReducer` 등록

### `src/components/layout/Sidebar.tsx`
- navItems 업데이트: 대시보드, 비즈니스 분석, 마케팅, 운영 관리, 설정

### `src/components/dashboard/RecentActivity.tsx`
- `ActivityItem` 인터페이스 export 추가

## 서브태스크 완료 현황

| ID  | 제목 | 상태 |
|-----|------|------|
| 9.1 | 대시보드 Redux 슬라이스(dashboardSlice) 및 fetchDashboardData 액션 구현 | ✅ |
| 9.2 | KPICard 컴포넌트 - 값 포맷팅 및 변화율 표시 구현 | ✅ |
| 9.3 | RevenueChart 컴포넌트 - Recharts LineChart/BarChart 통합 구현 | ✅ |
| 9.4 | AIInsightsSummary 및 RecentActivity 컴포넌트 구현 | ✅ |
| 9.5 | QuickActions 컴포넌트 및 네비게이션 구현 | ✅ |
| 9.6 | 시장 분석 목록/생성 페이지 구현 | ✅ |
| 9.7 | 경쟁사 분석 및 재무 예측 페이지 구현 | ✅ |
| 9.8 | 공통 UI 컴포넌트(Button, Input, Modal, Select, Table, Card) - Headless UI 기반 구현 | ✅ |
