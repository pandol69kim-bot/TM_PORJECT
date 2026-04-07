# Task 1.4 - 백엔드 .env.example 템플릿 생성

- **날짜:** 2026-03-30
- **상태:** 완료 (done)
- **우선순위:** high
- **의존성:** Task 1.3

## 작업 내용

PRD에 명시된 모든 환경 변수를 포함한 `.env.example` 템플릿 파일을 생성하고, `src/config/index.ts` 및 `src/types/env.d.ts`를 업데이트했습니다.

## 생성/수정된 파일

### `.env.example`
| 변수 | 설명 |
|------|------|
| NODE_ENV | 실행 환경 (development/production/test) |
| PORT | 서버 포트 (기본 4000) |
| JWT_ACCESS_SECRET | JWT 액세스 토큰 서명 키 |
| JWT_REFRESH_SECRET | JWT 리프레시 토큰 서명 키 |
| JWT_ACCESS_EXPIRES_IN | 액세스 토큰 만료 시간 (15m) |
| JWT_REFRESH_EXPIRES_IN | 리프레시 토큰 만료 시간 (7d) |
| FIREBASE_PROJECT_ID | Firebase 프로젝트 ID |
| FIREBASE_CLIENT_EMAIL | Firebase 서비스 계정 이메일 |
| FIREBASE_PRIVATE_KEY | Firebase 서비스 계정 Private Key |
| REDIS_URL | Redis 연결 URL |
| BCRYPT_ROUNDS | bcrypt 해싱 라운드 수 (12) |
| CORS_ORIGIN | 허용된 CORS 오리진 |

### `src/types/env.d.ts`
- `NodeJS.ProcessEnv` 인터페이스 확장으로 환경 변수 타입 정의

### `src/config/index.ts` (업데이트)
- 전체 환경 변수 로딩 및 구조화된 `config` 객체로 내보내기
- 필수 환경 변수 누락 시 경고 메시지 출력 (test 환경 제외)
- Firebase private key `\\n` → 실제 개행 변환 처리

## 검증

- `tsc --noEmit`: 오류 없이 완료
