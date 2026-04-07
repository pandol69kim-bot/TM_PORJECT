# Task 2 - Firebase Firestore 및 인증 인프라 설정

- **날짜:** 2026-03-30
- **상태:** 완료 (done)
- **우선순위:** high
- **복잡도:** 6
- **의존성:** Task 1

## 서브태스크 요약

| ID | 제목 | 상태 |
|----|------|------|
| 2.1 | Firebase Admin SDK 설치 및 초기화 | done |
| 2.2 | 환경 변수 기반 Firebase 설정 구성 | done |
| 2.3 | User 인터페이스 및 users 컬렉션 스키마 정의 | done |
| 2.4 | Customer, Campaign 인터페이스 및 컬렉션 스키마 정의 | done |
| 2.5 | Task, MarketAnalysis, TokenBlacklist 인터페이스 정의 | done |
| 2.6 | 제네릭 Firestore CRUD 유틸리티 함수 구현 | done |
| 2.7 | 커서 기반 페이지네이션 유틸리티 구현 | done |

## 생성된 파일

### `src/config/firebase.ts`
- Firebase Admin SDK 초기화 (중복 초기화 방지)
- `db`, `FieldValue`, `Timestamp`, `auth` 내보내기

### `src/types/models.ts`
Firestore 컬렉션 스키마 타입 정의:
- **User**: id, email, passwordHash, name, role, settings, timestamps
- **Customer**: 고객 세그먼트(vip/regular/new/at_risk), 구매이력, 커뮤니케이션 이력, churnRisk, upsellScore
- **Campaign**: 마케팅 캠페인 (email/sms/push), 발송 통계
- **Task**: 운영 태스크, 우선순위, 상태
- **MarketAnalysis**: 비즈니스 분석, insights, dataPoints
- **TokenBlacklist**: 인증 토큰 블랙리스트

### `src/utils/firestore.ts`
제네릭 CRUD + 페이지네이션 유틸리티:
- `createDocument<T>()` — 문서 생성 (자동 timestamps)
- `getDocument<T>()` — 단일 문서 조회
- `queryDocuments<T>()` — 조건부 필터 쿼리
- `updateDocument()` — 부분 업데이트 (updatedAt 자동 갱신)
- `deleteDocument()` — 문서 삭제
- `paginateQuery<T>()` — 커서 기반 페이지네이션 (hasMore 포함)

## 검증
- `tsc --noEmit`: 오류 없이 완료
