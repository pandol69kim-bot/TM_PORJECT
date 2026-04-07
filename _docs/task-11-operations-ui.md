# Task 11 - 운영 관리 UI 구현

- **날짜:** 2026-03-31
- **상태:** 완료 (done)
- **복잡도:** 6 / 우선순위: medium
- **의존 태스크:** Task 7 (운영 관리 API), Task 8 (프론트엔드 기본 구조)

## 생성된 파일

### `src/lib/api/operations.ts`
- `operationsAPI.getTasks(params?)` — GET /operations/tasks (status/priority/limit 필터)
- `operationsAPI.createTask(data)` — POST /operations/tasks
- `operationsAPI.updateTask(id, data)` — PUT /operations/tasks/:id
- `operationsAPI.deleteTask(id)` — DELETE /operations/tasks/:id
- `operationsAPI.prioritizeTasks()` — GET /operations/tasks/prioritize (AI 우선순위)
- `operationsAPI.getInventory()` — GET /operations/inventory
- `operationsAPI.createInventoryItem(data)` — POST /operations/inventory
- `operationsAPI.updateInventoryItem(id, data)` — PUT /operations/inventory/:id
- `operationsAPI.adjustQuantity(id, quantity)` — PATCH /operations/inventory/:id/quantity
- `operationsAPI.deleteInventoryItem(id)` — DELETE /operations/inventory/:id
- `operationsAPI.suggestReorderPoint(id)` — GET /operations/inventory/:id/reorder-suggest
- 타입: `Task`, `InventoryItem`, `PrioritizedTask`, `ReorderSuggestion`

### `src/hooks/useTasks.ts` (11.7)
- `fetchTasks` — filters(status/priority) 기반 조회
- `createTask` / `updateTask` / `deleteTask` — 낙관적 상태 업데이트 (setTasks 즉시 반영)
- 반환: `{ tasks, loading, error, refetch, createTask, updateTask, deleteTask }`

### `src/hooks/useInventory.ts` (11.7)
- `fetchInventory` — 전체 재고 조회
- `createItem` / `updateItem` / `adjustQuantity` / `deleteItem` — 낙관적 상태 업데이트
- 반환: `{ inventory, loading, error, refetch, createItem, updateItem, adjustQuantity, deleteItem }`

### `src/components/operations/TaskCard.tsx` (11.3)
- 우선순위 배지 (high=빨강/medium=노랑/low=회색)
- AI 분류 표시 (urgent_important 시 빨간 테두리 강조)
- 상태 전환 버튼 (`nextStatus` 맵: todo→in_progress→done→todo)
- 수정/삭제 버튼

### `src/components/operations/TaskColumn.tsx` (11.3)
- 칸반 컬럼 — status 필터링, 카드 수 배지
- 빈 컬럼 시 점선 placeholder 표시

### `src/components/operations/TaskBoard.tsx` (11.2)
- 3컬럼 칸반 (할 일 / 진행 중 / 완료)
- AI 우선순위 추천 버튼 → `operationsAPI.prioritizeTasks()` → `aiPriorities` 맵 → 각 TaskCard에 전달
- 추천 초기화 버튼

### `src/components/operations/AddTaskModal.tsx` (11.4)
- Headless UI Modal + React Hook Form + Zod
- 필드: title, description(textarea), priority(Select), dueDate(datetime-local)
- 신규/수정 공용 (editTask prop)

### `src/components/operations/AddInventoryModal.tsx` (11.5)
- 9개 필드: productName, sku, quantity, unit, unitCost, averageDailyUsage, leadTimeDays, safetyStockDays, category
- 2컬럼 그리드 레이아웃

### `src/components/operations/InventoryTable.tsx` (11.5, 11.6)
**상태 자동 계산 (stockStatus)**
- 재주문 시점 = averageDailyUsage × (leadTimeDays + safetyStockDays)
- quantity ≤ 0: 재고 없음(빨강) / ≤ reorderPoint: 재주문 필요(노랑) / 정상(초록)

**인라인 수량 조정 (11.6)**
- 조정 버튼 클릭 → 인라인 ±수량 입력 필드 표시 → `adjustQuantity` 호출

**AI 재주문 제안 (11.6)**
- 'AI 제안' 클릭 → `suggestReorderPoint(id)` → 해당 행 아래 확장 행으로 결과 표시
  - 재주문 시점 / 안전재고 / 권장 주문량 / reasoning

### `src/app/(dashboard)/operations/page.tsx` (11.1)
- Headless UI TabGroup (업무 관리 / 재고 관리)
- 탭 활성 스타일: 파란 하단 테두리

## 수정된 파일

### `src/hooks/index.ts`
- `useTasks`, `useInventory` export 추가

## 서브태스크 완료 현황

| ID   | 제목 | 상태 |
|------|------|------|
| 11.1 | 운영 관리 페이지 및 Headless UI Tabs 컴포넌트 구현 | ✅ |
| 11.2 | TaskBoard 컴포넌트 - 칸반 스타일 업무 보드 구현 | ✅ |
| 11.3 | TaskCard, TaskColumn 컴포넌트 및 업무 상태 변경 기능 구현 | ✅ |
| 11.4 | 업무 추가/수정 모달 및 AI 우선순위 추천 표시 구현 | ✅ |
| 11.5 | InventoryTable 컴포넌트 - 재고 목록 및 상태 표시 구현 | ✅ |
| 11.6 | 재고 수량 수정 및 AI 재주문 시점 추천 표시 구현 | ✅ |
| 11.7 | useTasks, useInventory 커스텀 훅 및 API 연동 구현 | ✅ |
