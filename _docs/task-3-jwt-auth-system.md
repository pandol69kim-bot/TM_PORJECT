# Task 3 - JWT 기반 인증 시스템 구현

- **날짜:** 2026-03-30
- **상태:** 완료 (done)
- **우선순위:** high
- **복잡도:** 7
- **의존성:** Task 2

## 서브태스크 요약

| ID | 제목 | 상태 |
|----|------|------|
| 3.1 | jsonwebtoken, bcryptjs 의존성 설치 | done |
| 3.2 | JWT 유틸리티 함수 구현 | done |
| 3.3 | 비밀번호 해싱 유틸리티 구현 | done |
| 3.4 | AuthService - signup | done |
| 3.5 | AuthService - login, logout | done |
| 3.6 | AuthService - refresh, isTokenBlacklisted | done |
| 3.7 | authenticate 인증 미들웨어 | done |
| 3.8 | 인증 라우터 및 컨트롤러 | done |

## 생성된 파일

### `src/utils/jwt.ts`
- `generateAccessToken` / `generateRefreshToken` — config 기반 서명
- `verifyAccessToken` / `verifyRefreshToken` — 검증 및 페이로드 반환

### `src/utils/password.ts`
- `hashPassword(password)` — bcrypt 해싱 (BCRYPT_ROUNDS=12)
- `comparePassword(password, hash)` — 검증

### `src/services/auth.service.ts`
- `signup` — 이메일 중복 체크 → bcrypt 해싱 → Firestore 저장 → 토큰 발급
- `login` — 사용자 조회 → 비밀번호 검증 → 토큰 발급
- `logout` — 토큰 블랙리스트 등록
- `refresh` — 리프레시 토큰 검증 → 새 액세스 토큰 발급
- `isTokenBlacklisted` — tokenBlacklist 컬렉션 조회
- `getProfile` / `updateProfile` / `updatePassword` — 프로필 관리

### `src/middleware/auth.middleware.ts`
- Bearer 토큰 추출 → 블랙리스트 확인 → JWT 검증 → `req.user` 설정

### `src/controllers/auth.controller.ts` + `src/routes/auth.routes.ts`
| 메서드 | 경로 | 인증 |
|--------|------|------|
| POST | /api/auth/signup | - |
| POST | /api/auth/login | - |
| POST | /api/auth/logout | ✓ |
| POST | /api/auth/refresh | - |
| GET | /api/auth/profile | ✓ |
| PUT | /api/auth/profile | ✓ |
| PUT | /api/auth/password | ✓ |

## 특이사항
- `jsonwebtoken` 타입 `expiresIn: string` 충돌 → `as any` 캐스트 처리
- `createDocument` 제네릭 제약 `Record<string, unknown>` 제거하여 모델 타입 호환

## 검증
- `tsc --noEmit`: 오류 없이 완료
