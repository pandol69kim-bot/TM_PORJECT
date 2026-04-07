# 파이프라인 예시 — 5단계 연결 (신규 사업 아이템 → 콘텐츠 자동화)

> **기본 URL**: `http://localhost:4000`  
> **인증**: 모든 요청에 `Authorization: Bearer <accessToken>` 헤더 필요  
> **흐름**: 각 Step의 output이 다음 Step의 input으로 자동 전달됨

---

## 파이프라인 구성

```
[사용자 입력]
     ↓
Step 0: orchestrator      → 입력 분석 & 작업 구조화
     ↓
Step 1: business-analyst  → 시장/비즈니스 분석
     ↓
Step 2: crm-agent         → 타겟 고객 세그먼트 전략
     ↓
Step 3: marketing-agent   → 마케팅 전략 & 캠페인 기획
     ↓
Step 4: shorts-agent      → 유튜브 쇼츠 스크립트 생성
```

---

## STEP 1. 파이프라인 생성

**`POST http://localhost:4000/api/orchestration`**

### Request Body
```json
{
  "name": "신규 사업 아이템 → 콘텐츠 자동화",
  "description": "사업 아이디어를 입력하면 비즈니스 분석 → 고객 전략 → 마케팅 → 쇼츠 콘텐츠까지 자동으로 생성하는 파이프라인",
  "steps": [
    {
      "order": 0,
      "agentId": "orchestrator",
      "agentName": "오케스트레이터"
    },
    {
      "order": 1,
      "agentId": "business-analyst",
      "agentName": "비즈니스 분석가"
    },
    {
      "order": 2,
      "agentId": "crm-agent",
      "agentName": "CRM 전문가"
    },
    {
      "order": 3,
      "agentId": "marketing-agent",
      "agentName": "마케팅 전문가"
    },
    {
      "order": 4,
      "agentId": "shorts-agent",
      "agentName": "쇼츠 콘텐츠 전문가"
    }
  ]
}
```

### curl 예시
```bash
curl -X POST http://localhost:4000/api/orchestration \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <accessToken>" \
  -d '{
    "name": "신규 사업 아이템 → 콘텐츠 자동화",
    "description": "사업 아이디어를 입력하면 비즈니스 분석 → 고객 전략 → 마케팅 → 쇼츠 콘텐츠까지 자동으로 생성하는 파이프라인",
    "steps": [
      { "order": 0, "agentId": "orchestrator", "agentName": "오케스트레이터" },
      { "order": 1, "agentId": "business-analyst", "agentName": "비즈니스 분석가" },
      { "order": 2, "agentId": "crm-agent", "agentName": "CRM 전문가" },
      { "order": 3, "agentId": "marketing-agent", "agentName": "마케팅 전문가" },
      { "order": 4, "agentId": "shorts-agent", "agentName": "쇼츠 콘텐츠 전문가" }
    ]
  }'
```

### 성공 응답 (201)
```json
{
  "success": true,
  "data": {
    "id": "AbCdEf123456",
    "userId": "user-id",
    "name": "신규 사업 아이템 → 콘텐츠 자동화",
    "description": "사업 아이디어를 입력하면 비즈니스 분석 → 고객 전략 → 마케팅 → 쇼츠 콘텐츠까지 자동으로 생성하는 파이프라인",
    "steps": [ ... ],
    "createdAt": "2026-04-06T00:00:00.000Z",
    "updatedAt": "2026-04-06T00:00:00.000Z"
  }
}
```

---

## STEP 2. 파이프라인 실행

**`POST http://localhost:4000/api/orchestration/{id}/run`**

> `{id}` = 생성 응답의 `data.id` 값

### Request Body
```json
{
  "input": "건강기능식품 구독 서비스를 1인 창업으로 시작하려 합니다. 초기 자본 500만원, 타겟은 30-40대 직장인 여성입니다."
}
```

### curl 예시
```bash
curl -X POST http://localhost:4000/api/orchestration/AbCdEf123456/run \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <accessToken>" \
  -d '{
    "input": "건강기능식품 구독 서비스를 1인 창업으로 시작하려 합니다. 초기 자본 500만원, 타겟은 30-40대 직장인 여성입니다."
  }'
```

### 성공 응답 (200)
```json
{
  "success": true,
  "data": {
    "id": "run-id-xyz",
    "pipelineId": "AbCdEf123456",
    "pipelineName": "신규 사업 아이템 → 콘텐츠 자동화",
    "status": "completed",
    "input": "건강기능식품 구독 서비스를 1인 창업으로 시작하려 합니다...",
    "logs": [
      {
        "stepOrder": 0,
        "agentId": "orchestrator",
        "agentName": "오케스트레이터",
        "status": "completed",
        "input": "건강기능식품 구독 서비스를 1인 창업으로...",
        "output": "【작업 구조화】\n1. 사업 유형: 건강기능식품 구독 커머스\n2. 초기 자본: 500만원\n3. 타겟: 30-40대 직장인 여성\n4. 분석 필요 영역: 시장성, 고객 페르소나, 마케팅 채널, 콘텐츠 전략",
        "timestamp": "2026-04-06T00:00:01.000Z"
      },
      {
        "stepOrder": 1,
        "agentId": "business-analyst",
        "agentName": "비즈니스 분석가",
        "status": "completed",
        "input": "【작업 구조화】\n1. 사업 유형: ...",
        "output": "【비즈니스 분석】\n▶ 시장 규모: 국내 건강기능식품 시장 6조원, 구독 커머스 연 30% 성장\n▶ 기회: 편의성 수요 증가, MZ세대 건강 관심 증가\n▶ 위협: 쿠팡/마켓컬리 경쟁, 초기 재고 비용\n▶ 차별화 포인트: 개인 맞춤 큐레이션, 소량 프리미엄 패키지",
        "timestamp": "2026-04-06T00:00:05.000Z"
      },
      {
        "stepOrder": 2,
        "agentId": "crm-agent",
        "agentName": "CRM 전문가",
        "status": "completed",
        "input": "【비즈니스 분석】...",
        "output": "【고객 전략】\n▶ 핵심 페르소나: 35세 직장인 여성, 건강 관심 높으나 시간 부족\n▶ 세그먼트: 입문자(비타민류) / 관리자(면역+다이어트) / 전문가(맞춤 기능성)\n▶ 이탈 방지: 3개월 약정 할인, 리뷰 작성 시 다음달 추가 샘플 제공\n▶ 업셀링: 2개월차부터 맞춤 업그레이드 플랜 제안",
        "timestamp": "2026-04-06T00:00:10.000Z"
      },
      {
        "stepOrder": 3,
        "agentId": "marketing-agent",
        "agentName": "마케팅 전문가",
        "status": "completed",
        "input": "【고객 전략】...",
        "output": "【마케팅 전략】\n▶ 채널: 인스타그램(비포/애프터), 유튜브 쇼츠(30초 리뷰), 네이버 블로그(SEO)\n▶ 런칭 캠페인: 얼리버드 50명 한정 50% 할인 → 후기 UGC 수집\n▶ 핵심 메시지: '바쁜 당신을 위한 건강 구독, 매달 큐레이션으로 배송'\n▶ 월 마케팅 예산: 50만원 (인플루언서 마이크로 2명 + 메타 광고)",
        "timestamp": "2026-04-06T00:00:15.000Z"
      },
      {
        "stepOrder": 4,
        "agentId": "shorts-agent",
        "agentName": "쇼츠 콘텐츠 전문가",
        "status": "completed",
        "input": "【마케팅 전략】...",
        "output": "【유튜브 쇼츠 스크립트 — 60초】\n\n[0-3초] 훅: '직장인인데 매달 건강 챙기기 너무 힘들죠?'\n[3-15초] 문제 제시: 퇴근 후 약국 가기 귀찮은 장면\n[15-35초] 솔루션: 박스 언박싱 — 맞춤 큐레이션 건강기능식품 도착\n[35-50초] 사회적 증거: '3개월 후기 — 피부도 좋아졌어요'\n[50-60초] CTA: '링크에서 얼리버드 50% 할인 지금 신청'\n\n#건강구독 #직장인건강 #언박싱 #건강기능식품추천",
        "timestamp": "2026-04-06T00:00:20.000Z"
      }
    ],
    "startedAt": "2026-04-06T00:00:00.000Z",
    "completedAt": "2026-04-06T00:00:21.000Z"
  }
}
```

---

## STEP 3. 실행 로그 조회 (선택)

**`GET http://localhost:4000/api/orchestration/{id}/runs`**

```bash
curl http://localhost:4000/api/orchestration/AbCdEf123456/runs \
  -H "Authorization: Bearer <accessToken>"
```

---

## 사용 가능한 agentId 목록

| agentId | agentName | 역할 |
|---|---|---|
| `orchestrator` | 오케스트레이터 | 입력 분석 및 작업 구조화 |
| `business-analyst` | 비즈니스 분석가 | 시장 동향, 기회/위협 분석 |
| `crm-agent` | CRM 전문가 | 고객 세그먼트, 이탈 방지, 업셀링 |
| `marketing-agent` | 마케팅 전문가 | 채널 전략, 캠페인 기획 |
| `shorts-agent` | 쇼츠 콘텐츠 전문가 | 유튜브 60초 쇼츠 스크립트 |
| `operations-agent` | 운영 관리 전문가 | 업무 우선순위, 프로세스 개선 |

> 활성 프롬프트(`isActive: true`)가 없는 경우 위 기본 역할 프롬프트가 자동 사용됨

---

## 다른 파이프라인 조합 예시

### A. 운영 최적화 파이프라인 (3단계)
```json
"steps": [
  { "order": 0, "agentId": "orchestrator",      "agentName": "오케스트레이터" },
  { "order": 1, "agentId": "business-analyst",  "agentName": "비즈니스 분석가" },
  { "order": 2, "agentId": "operations-agent",  "agentName": "운영 관리 전문가" }
]
```
**실행 입력 예**: `"이번 달 고객 불만 접수가 30% 증가했습니다. 주요 원인은 배송 지연입니다."`

### B. 마케팅 콘텐츠 파이프라인 (3단계)
```json
"steps": [
  { "order": 0, "agentId": "crm-agent",        "agentName": "CRM 전문가" },
  { "order": 1, "agentId": "marketing-agent",  "agentName": "마케팅 전문가" },
  { "order": 2, "agentId": "shorts-agent",     "agentName": "쇼츠 콘텐츠 전문가" }
]
```
**실행 입력 예**: `"20-30대 남성 피트니스 용품 구독 고객 대상 재구매 캠페인을 기획해주세요."`
