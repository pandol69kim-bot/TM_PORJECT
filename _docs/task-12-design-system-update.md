# Task 12 - 디자인 시스템 업데이트 (컬러 / 타이포그래피 / 토큰)

- **날짜:** 2026-04-02
- **상태:** 대기 (pending)
- **복잡도:** 5 / 우선순위: high
- **의존 태스크:** 없음
- **참고 문서:** docs/03_designer/design_system.md

## 작업 개요

`design_system.md` 기준으로 전체 디자인 토큰을 재정의한다.  
Tailwind config 및 글로벌 CSS에 반영하여 이후 컴포넌트/레이아웃 작업의 기반을 만든다.

## 서브태스크

| ID   | 제목 | 상태 |
|------|------|------|
| 12.1 | 컬러 팔레트 변경 — Primary / Neutral / Semantic 토큰 재정의 | ⬜ |
| 12.2 | 타이포그래피 변경 — Font Family, Size, Weight 토큰 재정의 | ⬜ |
| 12.3 | 스페이싱 / Border Radius / 그림자 토큰 변경 | ⬜ |
| 12.4 | 브레이크포인트 설정 확인 및 Mobile First 기준 적용 | ⬜ |
| 12.5 | 접근성 명도 대비 검증 (WCAG 2.1 AA, 최소 4.5:1) | ⬜ |

## 변경 대상 파일

- `tailwind.config.ts` — theme.extend 토큰 반영
- `src/styles/globals.css` — CSS 변수 및 기본 폰트 설정
