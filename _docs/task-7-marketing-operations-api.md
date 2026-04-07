# Task 7 - 마케팅 및 운영 관리 API 구현

- **날짜:** 2026-03-31
- **상태:** 완료 (done)
- **복잡도:** 7 / 우선순위: medium
- **의존 태스크:** Task 5 (AI 서비스)

## 생성된 파일

### `src/models/campaign.schema.ts`
- `CampaignInputSchema` — title, channel(email/sms/sns/search_ad/display), budget, targetAudience, startDate, endDate, content, tags
- `CampaignUpdateSchema` — 부분 수정 + status(draft/active/paused/completed/cancelled) + metrics 포함
- `CampaignFiltersSchema` — status, channel, cursor, limit 쿼리 필터
- `AICopyInputSchema` — product, targetAudience, channels 배열

### `src/models/task.schema.ts`
- `TaskInputSchema` — title, description, priority(low/medium/high), dueDate, assignedTo, tags
- `TaskUpdateSchema` — 부분 수정 + status(todo/in_progress/done/cancelled)
- `TaskFiltersSchema` — status, priority, dueBefore, cursor, limit

### `src/models/inventory.schema.ts`
- `InventoryInputSchema` — productName, sku, quantity, unit, unitCost, averageDailyUsage, leadTimeDays, safetyStockDays, category, location
- `InventoryUpdateSchema` — 부분 수정
- `InventoryQuantitySchema` — quantity(정수, 음수 허용), reason

### `src/services/marketing.service.ts`
**캠페인 CRUD (7.1)**
- `createCampaign` — Firestore 저장, 초기 metrics(impressions/clicks/conversions/spend/revenue = 0), status = 'draft'
- `getCampaigns` — status/channel 필터 + 커서 기반 페이지네이션
- `getCampaign` — 단건 조회 + userId 권한 검증 + ROI 자동 계산
- `updateCampaign` / `deleteCampaign` — userId 권한 검증 후 수정/삭제

**ROI 계산 (7.2)**
- `calculateROI(metrics)` — `((revenue - spend) / spend) * 100`, spend=0이면 0 반환

**AI 기능 (7.3)**
- `generateAICopy` — aiService.generateMarketingCopy 위임 (product, targetAudience, channels)
- `recommendTargetAudience` — 캠페인 정보 기반 AI 타겟 오디언스 분석

### `src/services/operations.service.ts`
**업무 관리 (7.4)**
- `getTasks` — status/priority 필터 + 커서 기반 페이지네이션
- `getTask` / `createTask` / `updateTask` / `deleteTask` — CRUD + userId 권한 검증

**AI 업무 우선순위 (7.5)**
- `prioritizeTasks` — todo 상태 업무 최대 50개 조회 → aiService.prioritizeTasks 위임 (아이젠하워 매트릭스)

**재고 관리 (7.6)**
- `getInventory` — userId 전체 재고 조회
- `getInventoryItem` / `createInventoryItem` / `updateInventoryItem` / `deleteInventoryItem`
- `adjustInventoryQuantity` — 현재 수량에 delta 적용, 음수 결과 시 INSUFFICIENT_STOCK 에러

**AI 재주문 제안 (7.7)**
- `suggestReorderPoints` — 재고 항목 조회 후 aiService.suggestReorderPoint 위임 (reorderPoint, safetyStock, recommendedOrderQuantity)

### `src/controllers/marketing.controller.ts`
- `createCampaign`, `getCampaigns`, `getCampaign`, `updateCampaign`, `deleteCampaign`
- `generateAICopy`, `recommendTargetAudience`
- FORBIDDEN(403) / NOT_FOUND(404) / SERVER_ERROR(500) 에러 분기

### `src/controllers/operations.controller.ts`
- `getTasks`, `getTask`, `createTask`, `updateTask`, `deleteTask`, `prioritizeTasks`
- `getInventory`, `getInventoryItem`, `createInventoryItem`, `updateInventoryItem`, `adjustInventoryQuantity`, `deleteInventoryItem`, `suggestReorderPoints`
- INSUFFICIENT_STOCK(400) 에러 분기 추가

### `src/routes/marketing.routes.ts`
`authenticate` 전체 적용 + Zod `validate` 미들웨어 연결

| 메서드 | 경로 |
|--------|------|
| POST | /api/marketing/campaigns |
| GET | /api/marketing/campaigns |
| GET | /api/marketing/campaigns/:id |
| PUT | /api/marketing/campaigns/:id |
| DELETE | /api/marketing/campaigns/:id |
| POST | /api/marketing/ai/copy |
| GET | /api/marketing/campaigns/:id/audience-recommend |

### `src/routes/operations.routes.ts`
`authenticate` 전체 적용 + Zod `validate` 미들웨어 연결

| 메서드 | 경로 |
|--------|------|
| GET | /api/operations/tasks |
| POST | /api/operations/tasks |
| GET | /api/operations/tasks/prioritize |
| GET | /api/operations/tasks/:id |
| PUT | /api/operations/tasks/:id |
| DELETE | /api/operations/tasks/:id |
| GET | /api/operations/inventory |
| POST | /api/operations/inventory |
| GET | /api/operations/inventory/:id |
| PUT | /api/operations/inventory/:id |
| PATCH | /api/operations/inventory/:id/quantity |
| DELETE | /api/operations/inventory/:id |
| GET | /api/operations/inventory/:id/reorder-suggest |

## 수정된 파일

### `src/app.ts`
- `marketingRoutes` → `/api/marketing` 등록
- `operationsRoutes` → `/api/operations` 등록

## 서브태스크 완료 현황

| ID  | 제목 | 상태 |
|-----|------|------|
| 7.1 | MarketingService 클래스 기본 구조 및 캠페인 CRUD 메서드 구현 | ✅ |
| 7.2 | ROI 자동 계산 로직 및 캠페인 상세 조회 통합 구현 | ✅ |
| 7.3 | AI 광고 문구 생성 및 타겟 오디언스 추천 기능 구현 | ✅ |
| 7.4 | OperationsService 클래스 및 업무(Task) CRUD 메서드 구현 | ✅ |
| 7.5 | AI 업무 우선순위 추천 기능 구현 | ✅ |
| 7.6 | 재고 관리 CRUD 기능 구현 | ✅ |
| 7.7 | AI 재주문 시점 제안 기능 구현 | ✅ |
| 7.8 | 마케팅/운영 라우터 및 컨트롤러 구현 | ✅ |
