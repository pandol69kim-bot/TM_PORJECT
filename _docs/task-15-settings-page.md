# Task 15 - 설정 페이지 구현 (프로필/비밀번호 변경)

- **날짜:** 2026-04-02
- **상태:** 완료 (done)
- **복잡도:** 4 / 우선순위: high
- **의존 태스크:** Task 3 (JWT 인증), Task 8 (프론트엔드 인증 UI)

## 발견된 문제

사이드바 '설정' 메뉴(`/settings`)가 Next.js 404로 연결됨.
백엔드에는 `GET/PUT /api/auth/profile`, `PUT /api/auth/password` API가 이미 구현되어 있었으나
프론트엔드 페이지 및 API 클라이언트 메서드가 누락된 상태.

## 생성/수정된 파일

### `src/app/(dashboard)/settings/page.tsx` (신규)
- 프로필 섹션: 이름 수정 → `PUT /api/auth/profile` → Redux `setUser` 동기화
- 비밀번호 변경 섹션: 현재 비밀번호 + 새 비밀번호 + 확인 → `PUT /api/auth/password`
- 성공/에러 피드백 배너 (`role="status"` / `role="alert"`)
- 서버 에러 코드 한글 메시지 매핑 (`INVALID_CREDENTIALS`, `MISSING_FIELDS` 등)
- Zod 유효성: 이름 필수/50자 이하, 비밀번호 8자 이상, 확인 일치 검증
- `aria-invalid`, `aria-describedby`, `aria-busy` 접근성 속성 적용

### `src/lib/api/auth.ts` (수정)
- `authAPI.updateProfile({ name })` — `PUT /api/auth/profile`
- `authAPI.updatePassword({ currentPassword, newPassword })` — `PUT /api/auth/password`

## 서브태스크 완료 현황

| ID   | 제목 | 상태 |
|------|------|------|
| 15.1 | 설정 페이지 라우트 생성 (`/settings`) | ✅ |
| 15.2 | 프로필 수정 폼 (이름, 이메일 읽기전용) | ✅ |
| 15.3 | 비밀번호 변경 폼 (현재/새/확인) | ✅ |
| 15.4 | `authAPI.updateProfile` / `updatePassword` 메서드 추가 | ✅ |
| 15.5 | Redux store 프로필 반영 (`setUser`) | ✅ |
| 15.6 | 서버 에러 한글 메시지 매핑 | ✅ |
