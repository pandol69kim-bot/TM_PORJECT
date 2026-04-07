# Task 10 - CRM 및 마케팅 UI 구현

- **날짜:** 2026-04-01
- **상태:** 완료 (done)
- **우선순위:** medium
- **복잡도:** 7
- **의존성:** Task 6, 7, 8 (모두 done 확인 후 진행)

## 생성된 파일

### API 클라이언트
- `src/lib/api/crm.ts` — Customer CRUD + AI 분석 (`/api/crm`)
- `src/lib/api/marketing.ts` — Campaign CRUD + AI 문구 생성 + 타겟 추천 (`/api/marketing`)

### 커스텀 훅
- `src/hooks/useCustomers.ts` — 고객 목록 상태 관리 (segment/search 필터 지원)
- `src/hooks/useCampaigns.ts` — 캠페인 목록 상태 관리 (status/channel 필터 지원)
- `src/hooks/index.ts` — 두 훅 export 추가

### CRM 컴포넌트
- `src/components/crm/CustomerFilters.tsx` — 세그먼트 버튼 필터 + 텍스트 검색
- `src/components/crm/CustomerTable.tsx` — 고객 목록 테이블 + AI 분석 버튼 + 상세 토글
- `src/components/crm/ChurnRiskIndicator.tsx` — AI 이탈 위험 / 업셀링 기회 표시
- `src/components/crm/AddCustomerModal.tsx` — React Hook Form + Zod 고객 추가 모달

### 마케팅 컴포넌트
- `src/components/marketing/CampaignCard.tsx` — 캠페인 카드 (성과 지표, ROI 표시)
- `src/components/marketing/AddCampaignModal.tsx` — React Hook Form + Zod 캠페인 생성 모달
- `src/components/marketing/AICopyGenerator.tsx` — AI 광고 문구 생성 모달 (클립보드 복사)

### 페이지
- `src/app/(dashboard)/crm/page.tsx` — CRM 메인 페이지
- `src/app/(dashboard)/marketing/page.tsx` — 마케팅 캠페인 페이지

### 수정된 파일
- `src/components/layout/Sidebar.tsx` — `/crm` (고객 관리) 메뉴 추가

## 검증
- `tsc --noEmit`: 오류 없이 완료
