# Task 14 - 페이지 레이아웃 디자인 변경 (Login / Dashboard)

- **날짜:** 2026-04-02
- **상태:** 대기 (pending)
- **복잡도:** 5 / 우선순위: medium
- **의존 태스크:** Task 12 (디자인 시스템), Task 13 (컴포넌트)
- **참고 문서:** docs/03_designer/wireframes.md

## 작업 개요

`wireframes.md` 기준으로 SCR-01(로그인), SCR-02(대시보드) 페이지 레이아웃을 재구현한다.  
모바일 First 반응형, Skip Navigation, 접근성 랜드마크를 모두 적용한다.

## 서브태스크

| ID   | 제목 | 상태 |
|------|------|------|
| 14.1 | AuthLayout — 모바일/데스크탑 중앙 정렬, footer 포함 | ⬜ |
| 14.2 | SCR-01 로그인 페이지 — 반응형 카드 레이아웃 (p-6 → p-8, shadow-sm → shadow-md) | ⬜ |
| 14.3 | SCR-01 에러 상태 UI — 이메일 에러 / 로딩 / 서버 에러 표시 | ⬜ |
| 14.4 | DashboardLayout — Skip Navigation, `<header>` / `<main>` 랜드마크 | ⬜ |
| 14.5 | SCR-02 대시보드 페이지 — 모바일 1컬럼 / 데스크탑 2컬럼 카드 그리드 | ⬜ |
| 14.6 | 반응형 동작 검증 — 640px / 1024px 브레이크포인트 기준 전체 확인 | ⬜ |

## 변경 대상 파일

- `src/components/templates/AuthLayout.tsx`
- `src/components/templates/DashboardLayout.tsx`
- `src/app/(auth)/login/page.tsx`
- `src/app/(dashboard)/page.tsx`
