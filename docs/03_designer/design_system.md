# Design System - SimpleLogin

## 1. 디자인 원칙

- **명확성(Clarity)**: 사용자가 즉시 이해할 수 있는 시각적 언어
- **일관성(Consistency)**: 모든 화면에서 동일한 패턴과 토큰 사용
- **접근성(Accessibility)**: WCAG 2.1 AA 기준 충족 (최소 4.5:1 명도 대비)
- **반응형(Responsive)**: Mobile First 접근 방식

---

## 2. 컬러 팔레트

### Primary Colors

| Token | Tailwind Class | Hex | 용도 |
|-------|---------------|-----|------|
| `color-primary-50`  | `blue-50`  | `#EFF6FF` | 배경 hover/focus |
| `color-primary-500` | `blue-500` | `#3B82F6` | 기본 버튼, 링크 |
| `color-primary-600` | `blue-600` | `#2563EB` | 버튼 hover |
| `color-primary-700` | `blue-700` | `#1D4ED8` | 버튼 active |

### Neutral Colors

| Token | Tailwind Class | Hex | 용도 |
|-------|---------------|-----|------|
| `color-neutral-50`  | `gray-50`  | `#F9FAFB` | 페이지 배경 |
| `color-neutral-200` | `gray-200` | `#E5E7EB` | 보더, 구분선 |
| `color-neutral-400` | `gray-400` | `#9CA3AF` | Placeholder |
| `color-neutral-500` | `gray-500` | `#6B7280` | 보조 텍스트 |
| `color-neutral-700` | `gray-700` | `#374151` | 라벨 텍스트 |
| `color-neutral-900` | `gray-900` | `#111827` | 헤딩, 주요 텍스트 |

### Semantic Colors

| Token | Tailwind Class | Hex | 용도 |
|-------|---------------|-----|------|
| `color-error-500`   | `red-500`   | `#EF4444` | 에러 아이콘, 보더 |
| `color-error-600`   | `red-600`   | `#DC2626` | 에러 텍스트 (AA 대비) |
| `color-success-600` | `green-600` | `#16A34A` | 성공 텍스트 |

---

## 3. 타이포그래피

Font Family: **Inter** (sans-serif fallback)

| Token | Tailwind Class | Size | Weight | 용도 |
|-------|---------------|------|--------|------|
| `text-display`    | `text-2xl font-bold`     | 24px | 700 | 페이지 타이틀 |
| `text-heading-md` | `text-lg font-semibold`  | 18px | 600 | 카드 타이틀 |
| `text-body-lg`    | `text-base font-normal`  | 16px | 400 | 본문 텍스트 |
| `text-label`      | `text-sm font-medium`    | 14px | 500 | 입력 필드 라벨 |
| `text-body-sm`    | `text-xs font-normal`    | 12px | 400 | 에러 메시지 |
| `text-button`     | `text-sm font-semibold`  | 14px | 600 | 버튼 텍스트 |

---

## 4. 스페이싱 (4px 기반)

| Token | Tailwind | Value | 용도 |
|-------|---------|-------|------|
| `space-2` | `p-2` | 8px  | 인라인 간격 |
| `space-3` | `p-3` | 12px | 입력 필드 내부 패딩 |
| `space-4` | `p-4` | 16px | 컴포넌트 내부 패딩 |
| `space-6` | `p-6` | 24px | 카드 패딩 |
| `space-8` | `p-8` | 32px | 카드 큰 패딩 |

---

## 5. 브레이크포인트 (Mobile First)

| Token | Tailwind Prefix | Min-Width |
|-------|----------------|-----------|
| `bp-default` | (없음) | 0px    |
| `bp-sm`      | `sm:` | 640px  |
| `bp-md`      | `md:` | 768px  |
| `bp-lg`      | `lg:` | 1024px |

---

## 6. 그림자

| Token | Tailwind Class | 용도 |
|-------|---------------|------|
| `shadow-sm` | `shadow-sm` | 카드 기본 |
| `shadow-md` | `shadow-md` | 카드 hover/데스크탑 |
| `shadow-focus` | `ring-2 ring-blue-500 ring-offset-2` | 키보드 포커스 |

---

## 7. Border Radius

| Token | Tailwind Class | Value | 용도 |
|-------|---------------|-------|------|
| `radius-md`   | `rounded-md`   | 6px   | 버튼, 입력 필드 |
| `radius-lg`   | `rounded-lg`   | 8px   | 카드 |
| `radius-xl`   | `rounded-xl`   | 12px  | 대형 카드 |
| `radius-full` | `rounded-full` | 9999px | 아바타 |

---

## 8. 접근성

### 명도 대비

| 조합 | 비율 | WCAG 등급 |
|------|------|----------|
| `gray-900` on `white`  | 16.0:1 | AAA |
| `gray-700` on `white`  | 8.6:1  | AAA |
| `blue-600` on `white`  | 5.9:1  | AA  |
| `red-600` on `white`   | 5.2:1  | AA  |
| `white` on `blue-600`  | 5.9:1  | AA  |

### Focus 스타일
```css
/* 모든 인터랙티브 요소 */
focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
```

### 최소 터치 영역
- 모바일 터치 타겟: **최소 44px × 44px** (WCAG 2.5.5)
- 버튼 최소 높이: `h-11` (44px)

---

## 9. 아이콘 시스템

- 라이브러리: **Heroicons** (Tailwind Labs 공식)
- 크기: `w-4 h-4` (16px), `w-5 h-5` (20px)
- 장식용 아이콘: `aria-hidden="true"` 필수
- 의미 있는 아이콘: `aria-label` 제공
