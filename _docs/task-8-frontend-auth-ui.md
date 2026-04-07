# Task 8 - Next.js 프론트엔드 기본 구조 및 인증 UI 구현

- **날짜:** 2026-03-31
- **상태:** 완료 (done)
- **복잡도:** 7 / 우선순위: high
- **의존 태스크:** Task 1

## 생성된 파일

### `src/store/slices/authSlice.ts`
- `login` createAsyncThunk — authAPI.login 호출 후 localStorage에 accessToken/refreshToken 저장
- `signup` createAsyncThunk — authAPI.signup 호출 후 토큰 저장
- reducers: `logout` (토큰 삭제 + 상태 초기화), `setUser`, `clearError`
- 상태: `user`, `isAuthenticated`, `loading`, `error`

### `src/store/slices/uiSlice.ts`
- reducers: `toggleSidebar`, `setSidebarOpen`, `setTheme`
- 상태: `sidebarOpen` (기본값 true), `theme` (light/dark)

### `src/store/index.ts` (수정)
- authReducer, uiReducer를 configureStore에 등록

### `src/lib/api/auth.ts`
- `authAPI.login(credentials)` — POST /auth/login
- `authAPI.signup(data)` — POST /auth/signup
- `authAPI.logout()` — POST /auth/logout
- `authAPI.refreshToken(refreshToken)` — POST /auth/refresh
- `authAPI.me()` — GET /auth/me

### `src/app/(auth)/layout.tsx`
- 인증 페이지 전용 레이아웃 (화면 중앙 정렬, max-w-md 카드)

### `src/app/(auth)/login/page.tsx`
- React Hook Form + Zod 유효성 검사 (`loginSchema`)
- 필드: email (이메일 형식), password (최소 6자)
- 로그인 성공 시 `/dashboard` 리다이렉트
- 에러 메시지 표시, 로딩 상태 처리

### `src/app/(auth)/signup/page.tsx`
- React Hook Form + Zod 유효성 검사 (`signupSchema`)
- 필드: name (최소 2자), email, password (최소 8자), confirmPassword (일치 검증)
- 회원가입 성공 시 `/dashboard` 리다이렉트

### `src/middleware.ts`
- 미인증 상태에서 보호된 라우트 접근 시 `/login` 리다이렉트
- 인증 상태에서 auth 페이지 접근 시 `/dashboard` 리다이렉트
- matcher: `/((?!api|_next/static|_next/image|favicon.ico).*)`

### `src/components/layout/Sidebar.tsx`
- navItems: 대시보드, 태스크 관리, 분석, 설정
- 현재 pathname에 따른 활성 스타일
- 하단 로그아웃 버튼 (dispatch logout 액션)
- `ui.sidebarOpen` 상태로 표시/숨김 제어

### `src/components/layout/MainLayout.tsx`
- Sidebar + 상단 햄버거 버튼 (toggleSidebar) + main 콘텐츠 영역
- 사이드바 열림/닫힘 토글

### `src/app/(dashboard)/layout.tsx`
- MainLayout으로 대시보드 라우트 그룹 감싸기

### `src/app/(dashboard)/dashboard/page.tsx`
- 대시보드 기본 페이지 (플레이스홀더)

## 수정된 파일

### `src/app/layout.tsx`
- Header/Footer 제거 → route group별 레이아웃으로 분리
- ReduxProvider만 유지 (html/body 래퍼)

## 라우트 구조

```
app/
├── layout.tsx          ← ReduxProvider (전역)
├── page.tsx            ← 홈 (루트)
├── middleware.ts       ← 인증 라우트 보호
├── (auth)/
│   ├── layout.tsx      ← 중앙 정렬 레이아웃
│   ├── login/page.tsx
│   └── signup/page.tsx
└── (dashboard)/
    ├── layout.tsx      ← MainLayout (Sidebar 포함)
    └── dashboard/page.tsx
```

## 서브태스크 완료 현황

| ID  | 제목 | 상태 |
|-----|------|------|
| 8.1 | Redux 타입 정의 및 커스텀 훅 구현 | ✅ |
| 8.2 | Redux 스토어 설정 및 Provider 래퍼 구현 | ✅ |
| 8.3 | Axios API 클라이언트 설정 및 인터셉터 구현 | ✅ |
| 8.4 | 인증 API 모듈 구현 | ✅ |
| 8.5 | 레이아웃 컴포넌트 구현 | ✅ |
| 8.6 | 로그인 페이지 구현 (React Hook Form + Zod) | ✅ |
| 8.7 | 회원가입 페이지 구현 | ✅ |
| 8.8 | Next.js 미들웨어 인증 라우트 보호 구현 | ✅ |
