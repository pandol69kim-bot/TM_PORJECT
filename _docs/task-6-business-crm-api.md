# Task 6 - 비즈니스 분석 및 CRM API 구현

- **날짜:** 2026-03-30
- **상태:** 완료 (done)
- **우선순위:** medium
- **복잡도:** 7
- **의존성:** Task 5

## 서브태스크 요약

| ID | 제목 | 상태 |
|----|------|------|
| 6.1 | Zod 스키마 4개 정의 | done |
| 6.2 | BusinessService + 대시보드 KPI | done |
| 6.3 | 시장 분석 CRUD + AI 인사이트 | done |
| 6.4 | 경쟁사 분석 + 재무 예측 API | done |
| 6.5 | 종합 보고서 생성 | done |
| 6.6 | CRMService - 고객 CRUD | done |
| 6.7 | 고객 목록 (검색/세그먼트 필터/페이지네이션) | done |
| 6.8 | AI 고객 분석 + CRM 라우터 | done |

## 생성된 파일

### `src/services/crm.service.ts`
- `createCustomer` — 이메일 중복 체크 + Firestore 저장
- `getCustomer` — 단일 조회 + userId 권한 검증
- `getCustomers` — 세그먼트 필터(Firestore) + 텍스트 검색(클라이언트 필터) + 커서 페이지네이션
- `updateCustomer` / `deleteCustomer` — 권한 검증 후 처리
- `analyzeCustomer` — churnRisk + upsellOpportunity AI 분석 후 결과를 Firestore에 업데이트

### `src/controllers/crm.controller.ts`
- 6개 핸들러: createCustomer, getCustomers, getCustomer, updateCustomer, deleteCustomer, analyzeCustomer
- 에러 코드별 상태 코드 처리 (403/404/409/500)

### `src/routes/crm.routes.ts`
`authenticate` + Zod `validate` 적용

| 메서드 | 경로 | 설명 |
|--------|------|------|
| POST | /api/crm | 고객 생성 |
| GET | /api/crm | 목록 조회 (검색/필터/페이지네이션) |
| GET | /api/crm/:id | 단일 조회 |
| PUT | /api/crm/:id | 수정 |
| DELETE | /api/crm/:id | 삭제 |
| POST | /api/crm/:id/analyze | AI 고객 분석 |

## 특이사항
- Firestore는 전문 검색 미지원 → 세그먼트는 Firestore 쿼리, 텍스트 검색은 클라이언트 필터링
- `Customer` 타입에 `id` 필드 존재로 스프레드 충돌 → 구조분해로 `id` 제거 후 재할당 처리

## 검증
- `tsc --noEmit`: 오류 없이 완료
