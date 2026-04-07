# Task 6.2 & 6.3 - BusinessService + 시장/경쟁사/재무 분석 API

- **날짜:** 2026-03-30
- **상태:** 완료 (done)
- **부모 태스크:** Task 6 - 비즈니스 분석 및 CRM API 구현

## 생성된 파일

### `src/services/business.service.ts`

**대시보드 KPI (6.2)**
- `getDashboardData(userId)` — 고객/캠페인/태스크 통계 + 최근 인사이트 병렬 집계

**시장 분석 CRUD (6.3)**
- `createMarketAnalysis` — AI 인사이트 생성 후 Firestore 저장
- `getMarketAnalyses` — 커서 기반 페이지네이션
- `getMarketAnalysis` — 단일 조회 + 권한(userId) 검증
- `updateMarketAnalysis` / `deleteMarketAnalysis`

**경쟁사 분석 (6.4 선행)**
- `createCompetitorAnalysis` / `getCompetitorAnalyses`

**재무 예측 (6.4 선행)**
- `createFinancialForecast` / `getFinancialForecasts`

**종합 보고서 (6.5 선행)**
- `generateReport` — 시장/경쟁사/재무 분석 + 대시보드 취합

### `src/controllers/business.controller.ts`
- `getDashboard`, `getReport`
- `createMarketAnalysis`, `getMarketAnalyses`, `getMarketAnalysis`, `updateMarketAnalysis`, `deleteMarketAnalysis`
- `createCompetitorAnalysis`, `getCompetitorAnalyses`
- `createFinancialForecast`, `getFinancialForecasts`

### `src/routes/business.routes.ts`
`authenticate` 전체 적용 + Zod `validate` 미들웨어 연결

| 메서드 | 경로 |
|--------|------|
| GET | /api/business/dashboard |
| GET | /api/business/report |
| POST | /api/business/market-analysis |
| GET/PUT/DELETE | /api/business/market-analysis/:id |
| POST/GET | /api/business/competitor-analysis |
| POST/GET | /api/business/financial-forecast |

## 검증
- `tsc --noEmit`: 오류 없이 완료
