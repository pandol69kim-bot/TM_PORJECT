# Task 13 - UI 컴포넌트 디자인 변경 (Atoms / Molecules / Organisms)

- **날짜:** 2026-04-02
- **상태:** 대기 (pending)
- **복잡도:** 6 / 우선순위: high
- **의존 태스크:** Task 12 (디자인 시스템 업데이트)
- **참고 문서:** docs/03_designer/components.md

## 작업 개요

`components.md` 스펙 기준으로 Atomic Design 전 계층의 컴포넌트를 재구현한다.  
Tailwind 클래스, 접근성 속성(aria), 인터랙션 상태를 모두 반영한다.

## 서브태스크

| ID   | 제목 | 상태 |
|------|------|------|
| 13.1 | Button — variant(primary/secondary/ghost), size, loading, disabled 상태 | ⬜ |
| 13.2 | Input — 기본/에러/비활성 상태, aria-invalid, focus 링 스타일 | ⬜ |
| 13.3 | Label / ErrorMessage / Spinner Atom 컴포넌트 업데이트 | ⬜ |
| 13.4 | PasswordInput (Molecule) — 표시/숨김 토글, aria-pressed | ⬜ |
| 13.5 | LoginForm (Molecule) — 서버 에러 배너, Zod 유효성 메시지 연동 | ⬜ |
| 13.6 | LoginCard (Organism) — 로고 영역 + 헤딩 + LoginForm 레이아웃 | ⬜ |
| 13.7 | DashboardHeader (Organism) — 로고, 아바타, 로그아웃 버튼 | ⬜ |

## 변경 대상 파일

- `src/components/ui/Button.tsx`
- `src/components/ui/Input.tsx`
- `src/components/ui/Label.tsx`
- `src/components/ui/ErrorMessage.tsx`
- `src/components/ui/Spinner.tsx`
- `src/components/auth/PasswordInput.tsx`
- `src/components/auth/LoginForm.tsx`
- `src/components/auth/LoginCard.tsx`
- `src/components/dashboard/DashboardHeader.tsx`
