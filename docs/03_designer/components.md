# Component Specifications - SimpleLogin (Atomic Design)

---

## ATOMS

### 1. Button (`components/ui/Button.tsx`)

**Props**

| Prop | Type | Default | 설명 |
|------|------|---------|------|
| `variant` | `'primary' \| 'secondary' \| 'ghost'` | `'primary'` | 스타일 종류 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 크기 |
| `isLoading` | `boolean` | `false` | 로딩 상태 |
| `disabled` | `boolean` | `false` | 비활성 |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | HTML type |
| `fullWidth` | `boolean` | `false` | 전체 너비 |
| `children` | `React.ReactNode` | — | 내용 |
| `onClick` | `() => void` | — | 클릭 핸들러 |

**Tailwind 클래스 (Primary)**

```
기본:     bg-blue-600 text-white rounded-md h-11 px-4 text-sm font-semibold
          transition-all duration-150
Hover:    hover:bg-blue-700
Focus:    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
Loading:  bg-blue-400 cursor-not-allowed (+ Spinner + "로그인 중...")
          aria-disabled="true" aria-busy="true" disabled
Disabled: bg-gray-200 text-gray-400 cursor-not-allowed

Secondary: bg-white text-gray-700 border border-gray-200 rounded-md h-11 px-4
           hover:bg-gray-50

Ghost:     bg-transparent text-blue-600 hover:bg-blue-50 rounded-md h-11 px-4
```

---

### 2. Input (`components/ui/Input.tsx`)

**Props**

| Prop | Type | Default | 설명 |
|------|------|---------|------|
| `type` | `'text' \| 'email' \| 'password'` | `'text'` | 입력 타입 |
| `id` | `string` | — | HTML id (Label 연결) |
| `hasError` | `boolean` | `false` | 에러 상태 |
| `disabled` | `boolean` | `false` | 비활성 |
| `autoComplete` | `string` | — | 자동완성 힌트 |
| `aria-describedby` | `string` | — | 에러 메시지 연결 |

**Tailwind 클래스**

```
기본:  w-full h-11 px-3 border border-gray-200 rounded-md text-sm bg-white
       placeholder:text-gray-400
       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500

에러:  border-red-500 bg-red-50 focus:ring-red-500
       aria-invalid="true"

비활성: bg-gray-50 text-gray-400 cursor-not-allowed opacity-60
```

**접근성**
- `hasError=true` → `aria-invalid="true"`
- `aria-describedby`로 ErrorMessage ID 연결
- `autoComplete="email"` / `autoComplete="current-password"`

---

### 3. Label (`components/ui/Label.tsx`)

```tsx
// 클래스: block text-sm font-medium text-gray-700 mb-1
// htmlFor로 Input과 반드시 연결
// required=true → "필수" 시각적 표시
```

---

### 4. ErrorMessage (`components/ui/ErrorMessage.tsx`)

**Props**

| Prop | Type | 설명 |
|------|------|------|
| `id` | `string` | aria-describedby 연결용 |
| `message` | `string \| undefined` | 에러 텍스트 |

```tsx
// 클래스: flex items-center gap-1 mt-1 text-xs text-red-600
// role="alert" aria-live="polite"
// 동적 표시 시 스크린 리더에 즉시 알림
```

---

### 5. Spinner (`components/ui/Spinner.tsx`)

```
클래스: animate-spin rounded-full border-2 border-current border-t-transparent
크기:   sm=w-3 h-3 / md=w-4 h-4 / lg=w-5 h-5
접근성: aria-hidden="true" (Button의 aria-busy로 상태 전달)
```

---

## MOLECULES

### 6. PasswordInput (`components/auth/PasswordInput.tsx`)

Input(password) + 표시/숨김 토글 버튼 결합

```tsx
<div className="relative">
  <Input
    type={showPassword ? "text" : "password"}
    // ...props 전달
  />
  <button
    type="button"
    className="absolute inset-y-0 right-0 pr-3 flex items-center
               text-gray-400 hover:text-gray-600"
    aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 표시"}
    aria-pressed={showPassword}
    onClick={toggleVisibility}
  >
    {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
  </button>
</div>
```

---

### 7. LoginForm (`components/auth/LoginForm.tsx`)

이메일 + 비밀번호 + 제출 버튼 조합

**Props**

| Prop | Type | 설명 |
|------|------|------|
| `onSubmit` | `(data: LoginFormData) => Promise<void>` | 제출 핸들러 |
| `isLoading` | `boolean` | 로딩 상태 |
| `serverError` | `string \| undefined` | 서버 에러 메시지 |

**유효성 검사 규칙 (Zod)**

| 필드 | 규칙 | 에러 메시지 |
|------|------|-----------|
| 이메일 | 필수 | "이메일을 입력해주세요." |
| 이메일 | 이메일 형식 | "올바른 이메일 주소를 입력해주세요." |
| 비밀번호 | 필수 | "비밀번호를 입력해주세요." |
| 비밀번호 | 최소 8자 | "비밀번호는 8자 이상이어야 합니다." |

```tsx
<form onSubmit={handleSubmit} noValidate aria-label="로그인 폼">
  {/* 서버 에러 */}
  {serverError && (
    <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200
                                  rounded-md text-sm text-red-600">
      {serverError}
    </div>
  )}

  {/* 이메일 */}
  <div className="mb-4">
    <Label htmlFor="email">이메일</Label>
    <Input type="email" id="email" aria-describedby="email-error" ... />
    <ErrorMessage id="email-error" message={errors.email} />
  </div>

  {/* 비밀번호 */}
  <div className="mb-6">
    <Label htmlFor="password">비밀번호</Label>
    <PasswordInput id="password" aria-describedby="password-error" ... />
    <ErrorMessage id="password-error" message={errors.password} />
  </div>

  <Button type="submit" variant="primary" fullWidth isLoading={isLoading}>
    {isLoading ? "로그인 중..." : "로그인"}
  </Button>
</form>
```

---

## ORGANISMS

### 8. LoginCard (`components/auth/LoginCard.tsx`)

로고 + 헤딩 + LoginForm 포함

```tsx
<div className="bg-white rounded-xl shadow-md p-6 sm:p-8 w-full max-w-md">
  {/* 로고 */}
  <div className="flex flex-col items-center mb-8">
    <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mb-3">
      <KeyIcon className="w-6 h-6 text-white" aria-hidden="true" />
    </div>
    <span className="text-xl font-bold text-gray-900">SimpleLogin</span>
  </div>

  {/* 헤딩 */}
  <div className="mb-6">
    <h1 className="text-lg font-semibold text-gray-900 mb-1">로그인</h1>
    <p className="text-sm text-gray-500">계정에 로그인하세요</p>
  </div>

  <LoginForm onSubmit={onSubmit} isLoading={isLoading} serverError={serverError} />
</div>
```

---

### 9. DashboardHeader (`components/dashboard/DashboardHeader.tsx`)

```tsx
<header className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
  <div className="max-w-4xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between">
    {/* 로고 */}
    <div className="flex items-center gap-2">
      <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
        <KeyIcon className="w-4 h-4 text-white" aria-hidden="true" />
      </div>
      <span className="text-base font-bold text-gray-900">SimpleLogin</span>
    </div>

    {/* 사용자 + 로그아웃 */}
    <div className="flex items-center gap-3">
      <span className="hidden sm:block text-sm text-gray-500">{userEmail}</span>
      <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center
                      text-sm font-semibold text-blue-700" aria-hidden="true">
        {userEmail.charAt(0).toUpperCase()}
      </div>
      <Button variant="ghost" size="sm" onClick={onLogout} ariaLabel="로그아웃">
        <ArrowRightOnRectangleIcon className="w-4 h-4" aria-hidden="true" />
        <span className="hidden sm:inline ml-1">로그아웃</span>
      </Button>
    </div>
  </div>
</header>
```

---

## TEMPLATES

### 10. AuthLayout (`components/templates/AuthLayout.tsx`)

```tsx
<div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center
                px-4 py-12 sm:px-6 lg:px-8">
  <div className="w-full max-w-md">
    {children}
  </div>
  <footer className="mt-8 text-xs text-gray-400 text-center">
    &copy; 2026 SimpleLogin. All rights reserved.
  </footer>
</div>
```

---

### 11. DashboardLayout (`components/templates/DashboardLayout.tsx`)

```tsx
<div className="min-h-screen bg-gray-50">
  {/* Skip Navigation */}
  <a href="#main-content"
     className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2
                focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white
                focus:rounded-md focus:text-sm">
    본문 바로가기
  </a>

  {header}

  <main className="max-w-4xl mx-auto px-4 py-6 sm:px-6 lg:px-8"
        id="main-content"
        tabIndex={-1}>
    {children}
  </main>
</div>
```

---

## 컴포넌트 트리

```
AuthLayout
└── LoginCard
    ├── [로고 UI]
    └── LoginForm
        ├── ErrorMessage (서버 에러)
        ├── Label + Input (이메일) + ErrorMessage
        ├── Label + PasswordInput + ErrorMessage
        │   └── Input + [토글 버튼]
        └── Button (제출)

DashboardLayout
├── DashboardHeader
│   ├── [로고]
│   ├── [사용자 이메일]
│   └── Button (로그아웃)
└── [대시보드 콘텐츠]
```

---

## 접근성 체크리스트

| 항목 | 컴포넌트 | 구현 방법 |
|------|----------|---------|
| 포커스 순서 | 모든 인터랙티브 요소 | DOM 순서 = 시각적 순서 |
| 포커스 표시 | Button, Input | `focus:ring-2 ring-blue-500` |
| 에러 연결 | Input ↔ ErrorMessage | `aria-describedby` |
| 에러 알림 | ErrorMessage | `role="alert"` + `aria-live` |
| 비밀번호 토글 | PasswordInput | `aria-label` + `aria-pressed` |
| 로딩 상태 | Button | `aria-busy` + `aria-disabled` |
| 랜드마크 | Layout | `<header>`, `<main>`, `<footer>` |
| Skip Nav | DashboardLayout | `#main-content` 링크 |
| 아이콘 | 모든 아이콘 | `aria-hidden` 또는 `aria-label` |
| 색상 대비 | 모든 텍스트 | 최소 4.5:1 (AA) |
| 터치 영역 | Button | 최소 44×44px (h-11) |
