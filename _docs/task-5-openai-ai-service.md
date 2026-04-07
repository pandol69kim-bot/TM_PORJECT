# Task 5 - OpenAI GPT-4 AI 서비스 통합

- **날짜:** 2026-03-30
- **상태:** 완료 (done)
- **우선순위:** high
- **복잡도:** 8
- **의존성:** Task 4

## 서브태스크 요약

| ID | 제목 | 상태 |
|----|------|------|
| 5.1 | OpenAI SDK 설치 및 설정 | done |
| 5.2 | AIService 기본 구조 + 응답 파싱 유틸리티 | done |
| 5.3 | generateMarketAnalysis | done |
| 5.4 | generateCompetitorAnalysis (SWOT) | done |
| 5.5 | generateFinancialForecast | done |
| 5.6 | predictChurnRisk + analyzeUpsellOpportunity | done |
| 5.7 | generateMarketingCopy (채널별) | done |
| 5.8 | prioritizeTasks + suggestReorderPoint | done |
| 5.9 | AI Rate Limit 미들웨어 + 컨트롤러 + 라우터 | done |

## 생성된 파일

### `src/config/openai.ts`
- OpenAI 클라이언트 초기화, `DEFAULT_MODEL` 내보내기

### `src/services/ai.service.ts`
GPT-4 기반 8개 AI 분석 메서드:

| 메서드 | 기능 |
|--------|------|
| `generateMarketAnalysis` | 시장 규모·성장률·트렌드·기회·위협 분석 |
| `generateCompetitorAnalysis` | SWOT + 경쟁사 강약점 비교 |
| `generateFinancialForecast` | 매출/비용 예측, 손익분기점 |
| `predictChurnRisk` | 이탈 위험도 점수 (0~100) + 요인 |
| `analyzeUpsellOpportunity` | 추천 제품 + 전환 확률 |
| `generateMarketingCopy` | 채널별 (SNS/이메일/광고) 맞춤 문구 |
| `prioritizeTasks` | 아이젠하워 매트릭스 기반 우선순위 |
| `suggestReorderPoint` | 재주문 시점·안전재고·발주량 계산 |

- `extractJson()` 헬퍼: GPT 응답에서 JSON 파싱 (code block 또는 raw JSON)
- `chatComplete()` 헬퍼: system/user 프롬프트 래퍼

### `src/controllers/ai.controller.ts`
- 8개 엔드포인트 핸들러, 에러 시 Winston 로깅 + `sendError` 응답

### `src/routes/ai.routes.ts`
- `authenticate` 미들웨어 전체 적용
- AI 전용 Rate Limit: 분당 10회 (429 응답)
- 8개 `POST /api/ai/*` 엔드포인트

## 설정 추가
- `config/index.ts`: `openai.apiKey`, `openai.model`
- `.env.example`: `OPENAI_API_KEY`, `OPENAI_MODEL`

## 검증
- `tsc --noEmit`: 오류 없이 완료
