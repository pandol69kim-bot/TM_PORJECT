# Task 4 - Express 서버 핵심 인프라 구축

- **날짜:** 2026-03-30
- **상태:** 완료 (done)
- **우선순위:** high
- **복잡도:** 6
- **의존성:** Task 3

## 서브태스크 요약

| ID | 제목 | 상태 |
|----|------|------|
| 4.1 | helmet, express-rate-limit, winston, zod 설치 | done |
| 4.2 | Winston 로거 + 요청 로깅 미들웨어 | done |
| 4.3 | Zod 유효성 검사 미들웨어 | done |
| 4.4 | 글로벌 에러 핸들러 + 404 핸들러 | done |
| 4.5 | sendSuccess / sendError 표준 응답 유틸리티 | done |
| 4.6 | GET /api/health 라우터 | done |
| 4.7 | createApp 팩토리 함수 (app.ts 재구성) | done |

## 생성/수정된 파일

### `src/utils/logger.ts`
- Winston 로거 (개발: debug+colorize, 프로덕션: info+json)

### `src/middleware/logger.middleware.ts`
- `requestLogger`: 메서드, URL, 상태코드, 응답시간, IP 로깅

### `src/middleware/validate.middleware.ts`
- `validate(schema)`: Zod 스키마 기반 body/query/params 검증, 400 + 상세 오류 반환

### `src/utils/response.ts`
- `sendSuccess(res, data, message?, statusCode?)` — 성공 응답
- `sendError(res, code, message, details?, statusCode?)` — 에러 응답

### `src/middleware/errorHandler.ts` (업데이트)
- `notFoundHandler` — 404 응답
- `errorHandler` — Winston 로깅 + 500 응답

### `src/routes/health.routes.ts`
- `GET /api/health` — `{ status: 'ok', timestamp }`

### `src/app.ts` (createApp 팩토리로 재작성)
미들웨어 적용 순서:
1. `helmet()` — 보안 헤더
2. `cors()` — CORS_ORIGIN 기반
3. `express.json({ limit: '10mb' })`
4. `requestLogger`
5. `rateLimit` — 15분/100req 기본값
6. 라우터 (`/api/health`, `/api/auth`)
7. `notFoundHandler` → `errorHandler`

### `src/config/index.ts` (업데이트)
- `rateLimit.windowMs`, `rateLimit.maxRequests` 추가

## 검증
- `tsc --noEmit`: 오류 없이 완료
