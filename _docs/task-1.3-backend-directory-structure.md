# Task 1.3 - 백엔드 기본 디렉토리 구조 및 엔트리 파일 생성

- **날짜:** 2026-03-30
- **상태:** 완료 (done)
- **우선순위:** high
- **의존성:** Task 1.2

## 작업 내용

`output/06_backend_dev/src` 하위에 디렉토리 구조를 생성하고 기본 엔트리 파일을 작성했습니다.

## 디렉토리 구조

```
src/
├── config/
│   └── index.ts       # 환경 변수 로딩 (PORT, NODE_ENV, JWT_SECRET, DATABASE_URL)
├── controllers/
│   └── index.ts       # 요청 핸들러 (placeholder)
├── services/
│   └── index.ts       # 비즈니스 로직 (placeholder)
├── routes/
│   └── index.ts       # /health 엔드포인트 포함
├── middleware/
│   ├── index.ts       # 미들웨어 re-export
│   └── errorHandler.ts
├── models/
│   └── index.ts       # 데이터 모델 (placeholder)
├── utils/
│   └── index.ts       # 유틸리티 (placeholder)
├── types/
│   └── index.ts       # AuthRequest, ApiResponse 공통 타입
├── app.ts             # Express 앱 설정 (cors, json, routes, errorHandler)
└── server.ts          # 서버 시작 (config.port 기준)
```

## 추가 설치 패키지

- `cors`, `@types/cors`
- `dotenv`

## 검증

- `tsc --noEmit`: 오류 없이 완료
- 헬스체크 엔드포인트: `GET /api/health` → `{ success: true, message: "Server is running" }`
