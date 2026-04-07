# Task 1.5 - 프론트엔드 Next.js 14 프로젝트 생성 및 추가 의존성 설치

- **날짜:** 2026-03-30
- **상태:** 완료 (done)
- **우선순위:** high

## 작업 내용

`output/05_frontend_dev` 디렉토리에 Next.js 14 프로젝트를 생성하고 Redux Toolkit, React Hook Form, Recharts 등 추가 라이브러리를 설치했습니다.

## 수행 단계

1. `output/05_frontend_dev` 디렉토리 생성
2. Next.js 14 프로젝트 생성
   ```
   npx create-next-app@14.2 . --typescript --tailwind --eslint --app --src-dir --no-git --use-npm --import-alias "@/*"
   ```
3. 상태 관리 의존성 설치
   ```
   npm install @reduxjs/toolkit@2.2.7 react-redux
   ```
4. 폼 관리 의존성 설치 (react-hook-form 최신 버전 사용 - @hookform/resolvers peer dep 충돌로 버전 조정)
   ```
   npm install react-hook-form zod@3.23.8 @hookform/resolvers
   ```
5. UI/차트 의존성 설치
   ```
   npm install recharts@2.12.7 axios@1.7.9 react-toastify@10.0.6 @headlessui/react@2.1.10
   ```

## 특이사항

- `react-hook-form@7.51.5` 고정 버전 설치 시 `@hookform/resolvers` peer dependency 충돌 발생
- `react-hook-form` 최신 버전(^7.72.0)으로 설치하여 해결

## 최종 package.json

```json
{
  "name": "05_frontend_dev",
  "version": "0.1.0",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "@headlessui/react": "^2.1.10",
    "@hookform/resolvers": "^5.2.2",
    "@reduxjs/toolkit": "^2.2.7",
    "axios": "^1.7.9",
    "next": "14.2.35",
    "react": "^18",
    "react-dom": "^18",
    "react-hook-form": "^7.72.0",
    "react-redux": "^9.2.0",
    "react-toastify": "^10.0.6",
    "recharts": "^2.12.7",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "eslint": "^8",
    "eslint-config-next": "14.2.35",
    "postcss": "^8",
    "tailwindcss": "^3.4.1",
    "typescript": "^5"
  }
}
```

## 검증

- `npm install` 오류 없이 완료
- `node_modules` 디렉토리 생성 확인
- package.json에 모든 의존성 정상 기록 확인
- scripts: dev, build, start, lint 모두 포함
