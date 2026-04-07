# Task 1.6 - 프론트엔드 디렉토리 구조 정리 및 기본 레이아웃 파일 생성

- **날짜:** 2026-03-30
- **상태:** 완료 (done)
- **우선순위:** high
- **의존성:** Task 1.5

## 작업 내용

`output/05_frontend_dev/src` 하위에 PRD 기준 디렉토리 구조를 생성하고 Redux 스토어, Axios 클라이언트, 레이아웃 컴포넌트를 작성했습니다.

## 디렉토리 구조

```
src/
├── app/
│   ├── layout.tsx        # ReduxProvider + Header + Footer 통합 루트 레이아웃
│   ├── page.tsx          # 기본 홈 페이지 (Next.js 생성)
│   └── globals.css
├── components/
│   ├── common/           # 공통 UI 컴포넌트
│   ├── layout/
│   │   ├── Header.tsx    # 네비게이션 헤더
│   │   └── Footer.tsx    # 푸터
│   └── features/         # 기능별 컴포넌트
├── hooks/
│   ├── index.ts
│   └── redux.ts          # useAppDispatch, useAppSelector 타입 훅
├── store/
│   ├── index.ts          # Redux configureStore (RootState, AppDispatch 내보내기)
│   └── provider.tsx      # 'use client' ReduxProvider 컴포넌트
├── lib/
│   └── axios.ts          # Axios 인스턴스 (baseURL, 인터셉터 - 401 처리)
├── types/
│   └── index.ts          # ApiResponse, User 공통 타입
└── styles/               # 글로벌 스타일 (예비)
```

## 검증

- `npm run build`: 오류 없이 완료 (Static 빌드 성공)
