# Task 16 - 유튜브 쇼츠 생성 메뉴 구현

- **날짜:** 2026-04-02
- **상태:** 완료 (done)
- **복잡도:** 7 / 우선순위: medium
- **의존 태스크:** Task 5 (OpenAI AI 서비스), Task 7 (마케팅 API), Task 11 (운영 UI)

## 목표

1인 창업자가 AI를 활용해 유튜브 쇼츠용 콘텐츠(스크립트, 제목, 해시태그, 썸네일 문구)를
간편하게 생성하고 저장·관리할 수 있는 전용 메뉴 구현.

---

## 서브태스크

| ID   | 제목 | 상태 |
|------|------|------|
| 16.1 | 백엔드 — Firestore 스키마 & Zod 모델 정의 | ✅ |
| 16.2 | 백엔드 — AI 쇼츠 생성 서비스 (`ai.service.ts` 확장) | ✅ |
| 16.3 | 백엔드 — REST API 라우터/컨트롤러 (`/api/shorts`) | ✅ |
| 16.4 | 프론트엔드 — API 클라이언트 (`src/lib/api/shorts.ts`) | ✅ |
| 16.5 | 프론트엔드 — 사이드바 메뉴 항목 추가 | ✅ |
| 16.6 | 프론트엔드 — 쇼츠 생성 페이지 (`/shorts/new`) | ✅ |
| 16.7 | 프론트엔드 — 쇼츠 목록 페이지 (`/shorts`) | ✅ |
| 16.8 | 프론트엔드 — 쇼츠 상세/수정 페이지 (`/shorts/[id]`) | ✅ |

---

## 상세 설계

### 16.1 Firestore 스키마 & Zod 모델

컬렉션: `shorts`

```typescript
interface ShortsContent {
  id: string;
  userId: string;
  topic: string;             // 주제 (입력값)
  targetAudience: string;    // 타겟 고객 (입력값)
  duration: 15 | 30 | 60;   // 영상 길이(초)
  style: 'informative' | 'entertaining' | 'promotional'; // 콘텐츠 스타일
  title: string;             // AI 생성: 쇼츠 제목
  script: string;            // AI 생성: 전체 스크립트
  scenes: Scene[];           // AI 생성: 장면별 분할 스크립트
  hashtags: string[];        // AI 생성: 해시태그
  thumbnailText: string;     // AI 생성: 썸네일 문구
  callToAction: string;      // AI 생성: CTA 문구
  status: 'draft' | 'saved'; // 저장 상태
  createdAt: string;
  updatedAt: string;
}

interface Scene {
  order: number;
  duration: number;    // 해당 장면 초
  narration: string;   // 나레이션/대사
  visualNote: string;  // 화면 연출 메모
}
```

### 16.2 AI 서비스 프롬프트

`ai.service.ts`에 `generateShortsContent(params)` 메서드 추가.

**프롬프트 구성:**
- 주제, 타겟 고객, 영상 길이, 스타일을 기반으로
- 제목 / 장면별 스크립트(순서·길이·나레이션·화면 연출) / 해시태그 / 썸네일 문구 / CTA 를 JSON으로 반환
- `response_format: { type: 'json_object' }` 사용

### 16.3 REST API (`/api/shorts`)

| 메서드 | 경로 | 설명 |
|--------|------|------|
| POST | `/api/shorts/generate` | AI 쇼츠 콘텐츠 생성 (저장 안 함) |
| POST | `/api/shorts` | 생성된 콘텐츠 저장 |
| GET  | `/api/shorts` | 저장된 쇼츠 목록 (페이지네이션) |
| GET  | `/api/shorts/:id` | 쇼츠 단건 조회 |
| PUT  | `/api/shorts/:id` | 쇼츠 수정 |
| DELETE | `/api/shorts/:id` | 쇼츠 삭제 |

### 16.4 프론트엔드 API 클라이언트

`src/lib/api/shorts.ts` 신규 생성.
- `generateShorts(params)` — POST `/shorts/generate` (timeout: 90000)
- `saveShorts(data)` — POST `/shorts`
- `getShortsList()` — GET `/shorts`
- `getShortsItem(id)` — GET `/shorts/:id`
- `updateShorts(id, data)` — PUT `/shorts/:id`
- `deleteShorts(id)` — DELETE `/shorts/:id`

### 16.5 사이드바 메뉴

`src/components/layout/Sidebar.tsx` 수정.
- 마케팅 섹션 또는 독립 섹션에 "유튜브 쇼츠" 항목 추가
- 아이콘: 유튜브/동영상 아이콘 (▶ 또는 SVG)
- 경로: `/shorts`

### 16.6 쇼츠 생성 페이지 (`/shorts/new`)

입력 폼:
- 주제 (필수)
- 타겟 고객 (필수)
- 영상 길이: 15초 / 30초 / 60초 선택
- 스타일: 정보형 / 오락형 / 홍보형 선택

생성 결과 표시:
- 쇼츠 제목
- 장면별 스크립트 카드 (순서 / 나레이션 / 화면 연출)
- 해시태그 목록
- 썸네일 문구
- CTA 문구
- "저장" 버튼 → `/shorts` 목록으로 이동

### 16.7 쇼츠 목록 페이지 (`/shorts`)

- 저장된 쇼츠 카드 목록 (제목, 주제, 영상 길이, 생성일)
- "+ 새 쇼츠 생성" 버튼 → `/shorts/new`
- 카드 클릭 → 상세 페이지

### 16.8 쇼츠 상세/수정 페이지 (`/shorts/[id]`)

- 저장된 쇼츠 전체 내용 표시
- 제목/스크립트/해시태그 인라인 수정 후 저장
- 삭제 버튼
