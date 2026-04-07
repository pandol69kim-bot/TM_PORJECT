# 1인창업자 AI에이전트 활용시스템

> 1인 창업자를 위한 AI 기반 비즈니스 자동화 플랫폼 — 시장 분석, CRM, 마케팅, 운영 관리를 하나의 대시보드에서.

---

## 프로젝트 개요

**1인창업자 AI에이전트 활용시스템**은 혼자 사업을 운영하는 창업자가 AI 에이전트의 도움을 받아 비즈니스의 핵심 영역을 효율적으로 관리할 수 있도록 설계된 풀스택 웹 애플리케이션입니다.

OpenAI GPT-4 모델을 활용한 AI 인사이트 엔진이 시장 동향 분석, 경쟁사 모니터링, 재무 예측, 고객 행동 분석 등을 자동화하여 의사결정 시간을 단축하고 비즈니스 성장 기회를 발굴합니다.

- **프론트엔드**: Next.js 14 + React 18 + TypeScript + TailwindCSS
- **백엔드**: Node.js + Express + TypeScript + Firebase Firestore
- **인증**: JWT (액세스/리프레시 토큰) + Firebase Auth
- **AI**: OpenAI API (GPT-4 Turbo)
- **배포**: Docker + Kubernetes + GitHub Actions CI/CD

---

## 주요 기능

| # | 기능 | 설명 |
|---|------|------|
| 1 | **AI 비즈니스 분석** | 시장 규모·트렌드 분석, 경쟁사 강약점 파악, 재무 예측 보고서를 AI가 자동 생성합니다. 산업별 맞춤형 인사이트와 액션 아이템을 제공합니다. |
| 2 | **고객 관계 관리 (CRM)** | 고객 정보 관리, 구매 이력 추적, 고객 세그먼트 분류, 맞춤형 커뮤니케이션 이력을 통합 관리합니다. AI가 고객 이탈 위험도와 업셀링 기회를 예측합니다. |
| 3 | **마케팅 캠페인 관리** | SNS·이메일·검색 광고 채널 통합 관리, 캠페인 ROI 자동 계산, AI 기반 타겟 오디언스 추천 및 광고 문구 생성 기능을 제공합니다. |
| 4 | **운영 관리** | 일일 업무 목록, 재고 관리, 공급업체 정보, 주문 처리 현황을 한 곳에서 관리합니다. AI가 업무 우선순위 및 재주문 시점을 자동 제안합니다. |
| 5 | **통합 대시보드** | 매출, 고객 수, 캠페인 성과, AI 인사이트 생성 횟수 등 핵심 KPI를 실시간 시각화합니다. 최근 활동 피드와 빠른 실행 단축키를 제공합니다. |
| 6 | **보안 인증 시스템** | JWT 기반 액세스/리프레시 토큰 로테이션, bcrypt 비밀번호 해싱, 토큰 폐기 목록(블랙리스트), 역할 기반 접근 제어(RBAC)를 구현합니다. |

---

## 기술 스택

### 프론트엔드

| 기술 | 버전 | 용도 |
|------|------|------|
| Next.js | 14.2.x | React 풀스택 프레임워크 (App Router) |
| React | 18.3.x | UI 컴포넌트 라이브러리 |
| TypeScript | 5.4.x | 정적 타입 검사 |
| TailwindCSS | 3.4.x | 유틸리티 기반 CSS 프레임워크 |
| Redux Toolkit | 2.2.x | 전역 상태 관리 |
| React Hook Form | 7.51.x | 폼 상태 관리 및 유효성 검사 |
| Zod | 3.23.x | 스키마 기반 런타임 유효성 검사 |
| Recharts | 2.12.x | 데이터 시각화 차트 |
| Axios | 1.7.x | HTTP 클라이언트 |
| React Toastify | 10.0.x | 알림 토스트 UI |
| Headless UI | 2.1.x | 접근성 기반 UI 컴포넌트 |

### 백엔드

| 기술 | 버전 | 용도 |
|------|------|------|
| Node.js | 18+ | JavaScript 런타임 |
| Express | 4.18.x | HTTP 서버 프레임워크 |
| TypeScript | 5.9.x | 정적 타입 검사 |
| Firebase Admin SDK | 11.11.x | Firestore DB, Firebase Auth |
| jsonwebtoken | 9.0.x | JWT 생성 및 검증 |
| bcryptjs | 2.4.x | 비밀번호 해싱 |
| Zod | 3.22.x | 요청 데이터 유효성 검사 |
| OpenAI SDK | 4.20.x | GPT-4 AI 인사이트 생성 |
| Winston | 3.11.x | 구조화 로깅 |
| Helmet | 7.1.x | HTTP 보안 헤더 |
| express-rate-limit | 7.1.x | API 요청 제한 |

### 인프라 및 DevOps

| 기술 | 버전 | 용도 |
|------|------|------|
| Docker | 24+ | 컨테이너화 |
| Kubernetes | 1.28+ | 컨테이너 오케스트레이션 |
| Nginx | 1.25+ | 리버스 프록시 / 정적 파일 서빙 |
| GitHub Actions | - | CI/CD 파이프라인 |
| Firebase Firestore | - | NoSQL 문서 데이터베이스 |
| Redis | 7.x | 세션 캐시 / Rate Limit 저장소 |

### 테스트

| 기술 | 버전 | 용도 |
|------|------|------|
| Jest | 29.7.x | 단위 및 통합 테스트 |
| ts-jest | 29.1.x | TypeScript Jest 변환기 |
| Supertest | 7.0.x | HTTP 통합 테스트 |
| Testing Library | 14.3.x | React 컴포넌트 테스트 |
| Cypress | 13.10.x | E2E 브라우저 테스트 |
| MSW | 2.3.x | API 모킹 |

---

## 프로젝트 구조

```
output/
├── 01_idea_analyst/          # 아이디어 분석 및 기획 문서
├── 02_planner/               # 프로젝트 계획 및 로드맵
├── 03_designer/              # UI/UX 디자인 설계
├── 04_architect/             # 시스템 아키텍처 설계
├── 05_frontend_dev/          # 프론트엔드 소스코드
│   ├── src/
│   │   ├── app/              # Next.js App Router 페이지
│   │   ├── components/       # 재사용 가능한 UI 컴포넌트
│   │   │   ├── ui/           # 기본 UI 요소 (Button, Input, Modal 등)
│   │   │   ├── dashboard/    # 대시보드 위젯
│   │   │   ├── business/     # 비즈니스 분석 컴포넌트
│   │   │   ├── crm/          # CRM 컴포넌트
│   │   │   ├── marketing/    # 마케팅 컴포넌트
│   │   │   ├── operations/   # 운영 관리 컴포넌트
│   │   │   └── layout/       # 레이아웃 (Sidebar, Header 등)
│   │   ├── hooks/            # 커스텀 React 훅
│   │   ├── store/            # Redux Toolkit 스토어 및 슬라이스
│   │   ├── lib/              # API 클라이언트, 유틸리티
│   │   ├── types/            # TypeScript 타입 정의
│   │   └── middleware.ts     # Next.js 미들웨어 (인증 보호)
│   ├── next.config.js
│   ├── tailwind.config.ts
│   └── package.json
├── 06_backend_dev/           # 백엔드 소스코드
│   ├── src/
│   │   ├── app.ts            # Express 앱 팩토리
│   │   ├── server.ts         # HTTP 서버 진입점
│   │   ├── config/           # 환경 설정 모듈
│   │   ├── controllers/      # HTTP 요청 핸들러
│   │   │   ├── auth.controller.ts
│   │   │   ├── business.controller.ts
│   │   │   ├── crm.controller.ts
│   │   │   ├── marketing.controller.ts
│   │   │   ├── operations.controller.ts
│   │   │   └── ai.controller.ts
│   │   ├── services/         # 비즈니스 로직 레이어
│   │   │   ├── auth.service.ts
│   │   │   ├── business.service.ts
│   │   │   ├── crm.service.ts
│   │   │   ├── marketing.service.ts
│   │   │   ├── operations.service.ts
│   │   │   └── ai.service.ts
│   │   ├── routes/           # Express 라우터
│   │   ├── middleware/       # 인증, 유효성 검사, 에러 처리 미들웨어
│   │   ├── models/           # Zod 스키마 및 타입 정의
│   │   ├── utils/            # JWT, Firebase, 로거 유틸리티
│   │   └── types/            # 공유 타입 정의
│   └── package.json
├── 07_tester/                # 테스트 스위트
│   ├── tests/
│   │   ├── frontend/
│   │   │   └── components/   # React 컴포넌트 단위 테스트
│   │   ├── backend/
│   │   │   ├── auth.test.ts  # 인증 API 통합 테스트
│   │   │   ├── business.test.ts  # 비즈니스 분석 API 테스트
│   │   │   └── marketing.test.ts # 마케팅 API 테스트
│   │   └── e2e/
│   │       ├── auth.spec.cy.ts       # 인증 E2E 테스트
│   │       ├── dashboard.spec.cy.ts  # 대시보드 E2E 테스트
│   │       ├── support/      # Cypress 커스텀 커맨드
│   │       └── fixtures/     # 테스트 픽스처 데이터
│   ├── jest.config.ts
│   ├── jest.setup.ts
│   ├── cypress.config.ts
│   └── package.json
└── 08_deployer/              # 배포 설정
    ├── docker/               # Dockerfile (frontend, backend)
    ├── docker-compose.yml    # 로컬 개발 환경
    ├── docker-compose.prod.yml  # 프로덕션 환경
    ├── k8s/                  # Kubernetes 매니페스트
    │   ├── namespace.yaml
    │   ├── secrets.yaml
    │   ├── configmap.yaml
    │   ├── ingress.yaml
    │   ├── frontend/
    │   ├── backend/
    │   └── redis/
    ├── nginx/                # Nginx 설정
    ├── monitoring/           # 모니터링 설정
    └── scripts/              # 배포 자동화 스크립트
```

---

## 시작하기

### 사전 요구사항

- **Node.js** 18.0.0 이상 ([nodejs.org](https://nodejs.org))
- **npm** 9.0.0 이상 (Node.js에 포함)
- **Firebase 계정** ([console.firebase.google.com](https://console.firebase.google.com))
  - Firestore 데이터베이스 생성 필요
  - Firebase Admin SDK 서비스 계정 키 발급 필요
- **OpenAI API 키** ([platform.openai.com](https://platform.openai.com))
  - GPT-4 Turbo 모델 접근 권한 필요

선택 사항 (배포 시):
- **Docker** 24.0.0 이상
- **kubectl** (Kubernetes 배포 시)

---

### 설치 방법

#### 1. 저장소 클론

```bash
git clone <repository-url>
cd PROJECT
```

#### 2. 백엔드 의존성 설치

```bash
cd output/06_backend_dev
npm install
```

#### 3. 프론트엔드 의존성 설치

```bash
cd output/05_frontend_dev
npm install
```

#### 4. 테스트 의존성 설치

```bash
cd output/07_tester
npm install
```

---

### 환경 변수 설정

#### 백엔드 환경 변수 (`output/06_backend_dev/.env`)

```dotenv
# 서버 설정
NODE_ENV=development
PORT=4000
API_VERSION=v1
APP_NAME=1인창업자AI시스템

# JWT 설정
JWT_ACCESS_SECRET=your-access-token-secret-min-32-chars
JWT_REFRESH_SECRET=your-refresh-token-secret-min-32-chars
JWT_ACCESS_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=30d

# Firebase 설정
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# OpenAI 설정
OPENAI_API_KEY=sk-your-openai-api-key
OPENAI_MODEL=gpt-4-turbo-preview

# 보안 설정
BCRYPT_ROUNDS=12
ALLOWED_ORIGINS=http://localhost:3000,https://your-domain.com

# 레이트 리미팅
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
AUTH_RATE_LIMIT_MAX=10
```

#### 프론트엔드 환경 변수 (`output/05_frontend_dev/.env.local`)

```dotenv
# API 서버 URL
NEXT_PUBLIC_API_URL=http://localhost:4000/api

# 앱 설정
NEXT_PUBLIC_APP_NAME=1인창업자 AI에이전트 활용시스템
NEXT_PUBLIC_APP_VERSION=1.0.0

# Firebase 클라이언트 설정 (선택)
NEXT_PUBLIC_FIREBASE_API_KEY=your-web-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-firebase-project-id
```

---

### 실행 방법

#### 프론트엔드 개발 서버 (포트 3000)

```bash
cd output/05_frontend_dev
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속

#### 백엔드 개발 서버 (포트 4000)

```bash
cd output/06_backend_dev
npm run dev
```

API 헬스체크: [http://localhost:4000/api/health](http://localhost:4000/api/health)

#### 두 서버 동시 실행 (루트 디렉터리에서)

```bash
# 터미널 1
cd output/05_frontend_dev && npm run dev

# 터미널 2
cd output/06_backend_dev && npm run dev
```

---

## API 문서

기본 URL: `http://localhost:4000/api`

### 인증 API (`/auth`)

| 메서드 | 엔드포인트 | 인증 필요 | 설명 |
|--------|------------|-----------|------|
| POST | `/auth/signup` | 불필요 | 새 계정 생성 (이름, 이메일, 비밀번호) |
| POST | `/auth/login` | 불필요 | 로그인 → 액세스/리프레시 토큰 반환 |
| POST | `/auth/logout` | 필요 | 로그아웃 및 토큰 폐기 |
| POST | `/auth/refresh` | 불필요 | 리프레시 토큰으로 액세스 토큰 갱신 |
| GET | `/auth/profile` | 필요 | 현재 사용자 프로필 조회 |
| PUT | `/auth/profile` | 필요 | 프로필 정보 수정 (이름, 설정 등) |
| PUT | `/auth/password` | 필요 | 비밀번호 변경 |

### 비즈니스 분석 API (`/business`)

| 메서드 | 엔드포인트 | 인증 필요 | 설명 |
|--------|------------|-----------|------|
| GET | `/business/dashboard` | 필요 | 대시보드 KPI 및 요약 데이터 조회 |
| GET | `/business/market-analysis` | 필요 | 시장 분석 목록 조회 (페이지네이션) |
| POST | `/business/market-analysis` | 필요 | 새 시장 분석 생성 (AI 인사이트 포함) |
| GET | `/business/competitor-analysis` | 필요 | 경쟁사 분석 목록 조회 |
| POST | `/business/competitor-analysis` | 필요 | 경쟁사 분석 추가 |
| GET | `/business/financial-forecast` | 필요 | 재무 예측 데이터 조회 |
| POST | `/business/financial-forecast` | 필요 | 재무 분석 데이터 추가 |
| POST | `/business/generate-report` | 필요 | 종합 비즈니스 보고서 생성 |

### CRM API (`/crm`)

| 메서드 | 엔드포인트 | 인증 필요 | 설명 |
|--------|------------|-----------|------|
| GET | `/crm` | 필요 | 고객 목록 조회 (검색, 필터, 페이지네이션) |
| POST | `/crm` | 필요 | 새 고객 등록 |
| GET | `/crm/:id` | 필요 | 특정 고객 상세 조회 |
| PUT | `/crm/:id` | 필요 | 고객 정보 수정 |
| DELETE | `/crm/:id` | 필요 | 고객 삭제 |

### 마케팅 API (`/marketing`)

| 메서드 | 엔드포인트 | 인증 필요 | 설명 |
|--------|------------|-----------|------|
| GET | `/marketing` | 필요 | 캠페인 목록 조회 (상태 필터 가능) |
| POST | `/marketing` | 필요 | 새 캠페인 생성 |
| GET | `/marketing/:id` | 필요 | 캠페인 상세 및 성과 지표 조회 |
| PUT | `/marketing/:id` | 필요 | 캠페인 정보 수정 |
| POST | `/marketing/ai-copy` | 필요 | AI 광고 문구 생성 |

### 운영 관리 API (`/operations`)

| 메서드 | 엔드포인트 | 인증 필요 | 설명 |
|--------|------------|-----------|------|
| GET | `/operations` | 필요 | 업무 목록 조회 |
| POST | `/operations` | 필요 | 새 업무 추가 |
| PUT | `/operations/:id` | 필요 | 업무 상태/정보 수정 |
| GET | `/operations/inventory` | 필요 | 재고 현황 조회 |

### 공통 응답 형식

```json
{
  "success": true,
  "data": { ... },
  "message": "작업 설명",
  "timestamp": "2026-03-25T00:00:00.000Z"
}
```

오류 응답:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "유효성 검사에 실패했습니다",
    "details": [ ... ]
  },
  "timestamp": "2026-03-25T00:00:00.000Z"
}
```

### 인증 헤더

보호된 엔드포인트는 다음 헤더가 필요합니다:

```
Authorization: Bearer <accessToken>
```

---

## 테스트 실행

테스트 디렉터리로 이동 후 실행합니다.

```bash
cd output/07_tester
```

### Jest 단위 및 통합 테스트

```bash
# 모든 테스트 실행
npm test

# 테스트 + 커버리지 리포트 생성
npm run test:coverage

# 프론트엔드 컴포넌트 테스트만 실행
npm run test:frontend

# 백엔드 API 통합 테스트만 실행
npm run test:backend

# 파일 변경 시 자동 재실행 (감시 모드)
npm run test:watch
```

커버리지 리포트는 `output/07_tester/coverage/` 디렉터리에 생성됩니다.
목표 커버리지: 구문(Statements) 80%, 함수(Functions) 80%, 라인(Lines) 80%, 분기(Branches) 70%

### Cypress E2E 테스트

E2E 테스트 실행 전 프론트엔드(`localhost:3000`)와 백엔드(`localhost:4000`) 서버가 실행 중이어야 합니다.

```bash
# Cypress GUI 모드로 실행 (개발 중 권장)
npm run test:e2e:open

# Headless 모드로 실행 (CI/CD 환경)
npm run test:e2e:headless

# 전체 E2E 테스트 실행
npm run test:e2e
```

### CI 전체 테스트 (Jest + Cypress)

```bash
npm run test:ci
```

---

## 배포

### Docker Compose (로컬/스테이징)

```bash
cd output/08_deployer

# 개발 환경 실행
docker-compose up -d

# 프로덕션 환경 실행
docker-compose -f docker-compose.prod.yml up -d

# 서비스 중지
docker-compose down

# 로그 확인
docker-compose logs -f backend
docker-compose logs -f frontend
```

`docker-compose.yml`은 다음 서비스를 포함합니다:
- `frontend` — Next.js 앱 (포트 3000)
- `backend` — Express API 서버 (포트 4000)
- `redis` — 캐시 및 세션 스토어 (포트 6379)
- `nginx` — 리버스 프록시 (포트 80/443)

### Kubernetes

```bash
cd output/08_deployer

# 네임스페이스 생성
kubectl apply -f k8s/namespace.yaml

# 시크릿 및 컨피그맵 적용
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/configmap.yaml

# 애플리케이션 배포
kubectl apply -f k8s/backend/
kubectl apply -f k8s/frontend/
kubectl apply -f k8s/redis/

# 인그레스 설정
kubectl apply -f k8s/ingress.yaml

# 배포 상태 확인
kubectl get pods -n ai-entrepreneur-system
kubectl get services -n ai-entrepreneur-system
```

### GitHub Actions CI/CD

`.github/workflows/` 디렉터리의 파이프라인은 다음 단계를 자동 실행합니다:

1. 코드 Lint 및 타입 체크
2. Jest 단위/통합 테스트
3. Docker 이미지 빌드 및 레지스트리 푸시
4. Kubernetes 클러스터 롤링 배포
5. Cypress E2E 스모크 테스트

---

## 라이선스

MIT License

Copyright (c) 2026 1인창업자 AI에이전트 활용시스템

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
