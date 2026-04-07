import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: '1인 창업자 AI 활용 시스템 API',
      version: '1.0.0',
      description: '비즈니스 분석, CRM, 마케팅, 운영 관리를 위한 AI 기반 REST API',
    },
    servers: [{ url: 'http://localhost:4000', description: 'Development Server' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        // ── 공통 ──────────────────────────────────────────────
        ApiSuccess: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { type: 'object' },
            message: { type: 'string' },
          },
        },
        ApiError: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: {
              type: 'object',
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
        // ── Auth ──────────────────────────────────────────────
        SignupRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string', example: '홍길동' },
            email: { type: 'string', format: 'email', example: 'user@example.com' },
            password: { type: 'string', minLength: 8, example: 'password123' },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'user@example.com' },
            password: { type: 'string', example: 'password123' },
          },
        },
        AuthTokens: {
          type: 'object',
          properties: {
            accessToken: { type: 'string' },
            refreshToken: { type: 'string' },
            userId: { type: 'string' },
          },
        },
        // ── Customer ──────────────────────────────────────────
        CustomerInput: {
          type: 'object',
          required: ['name', 'email', 'segment'],
          properties: {
            name: { type: 'string', example: '김철수' },
            email: { type: 'string', format: 'email', example: 'kim@example.com' },
            phone: { type: 'string', example: '010-1234-5678' },
            company: { type: 'string', example: '스타트업 주식회사' },
            segment: { type: 'string', enum: ['vip', 'regular', 'new', 'at_risk'], example: 'new' },
          },
        },
        Customer: {
          allOf: [
            { $ref: '#/components/schemas/CustomerInput' },
            {
              type: 'object',
              properties: {
                id: { type: 'string' },
                userId: { type: 'string' },
                churnRisk: { type: 'string' },
                upsellOpportunity: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
              },
            },
          ],
        },
        // ── Campaign ──────────────────────────────────────────
        CampaignInput: {
          type: 'object',
          required: ['title', 'channel'],
          properties: {
            title: { type: 'string', example: '봄 시즌 SNS 캠페인' },
            channel: { type: 'string', enum: ['email', 'sms', 'sns', 'search_ad', 'display'], example: 'sns' },
            budget: { type: 'number', example: 500000 },
            targetAudience: { type: 'string', example: '30대 직장인' },
            startDate: { type: 'string', format: 'date', example: '2026-04-01' },
            endDate: { type: 'string', format: 'date', example: '2026-04-30' },
            content: { type: 'string', example: '광고 문구' },
            tags: { type: 'array', items: { type: 'string' }, example: ['봄', '프로모션'] },
          },
        },
        Campaign: {
          allOf: [
            { $ref: '#/components/schemas/CampaignInput' },
            {
              type: 'object',
              properties: {
                id: { type: 'string' },
                userId: { type: 'string' },
                status: { type: 'string', enum: ['draft', 'active', 'paused', 'completed', 'cancelled'] },
                metrics: {
                  type: 'object',
                  properties: {
                    impressions: { type: 'integer' },
                    clicks: { type: 'integer' },
                    conversions: { type: 'integer' },
                    spend: { type: 'number' },
                    revenue: { type: 'number' },
                    roi: { type: 'number' },
                  },
                },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
              },
            },
          ],
        },
        // ── Task ──────────────────────────────────────────────
        TaskInput: {
          type: 'object',
          required: ['title', 'priority'],
          properties: {
            title: { type: 'string', example: '주간 보고서 작성' },
            description: { type: 'string', example: '이번 주 매출 현황 정리' },
            priority: { type: 'string', enum: ['low', 'medium', 'high'], example: 'high' },
            dueDate: { type: 'string', format: 'date', example: '2026-04-07' },
            tags: { type: 'array', items: { type: 'string' } },
          },
        },
        // ── Agent ────────────────────────────────────────────
        AgentInput: {
          type: 'object',
          required: ['name', 'description'],
          properties: {
            name: { type: 'string', example: '데이터 분석 에이전트' },
            description: { type: 'string', example: '데이터 수집 및 통계 분석 담당' },
          },
        },
        Agent: {
          allOf: [
            { $ref: '#/components/schemas/AgentInput' },
            {
              type: 'object',
              properties: {
                id: { type: 'string' },
                userId: { type: 'string', nullable: true, description: 'null이면 기본 에이전트' },
                isBuiltin: { type: 'boolean', example: false },
                createdAt: { type: 'string', format: 'date-time' },
              },
            },
          ],
        },
        // ── Prompt ───────────────────────────────────────────
        PromptInput: {
          type: 'object',
          required: ['agentId', 'name', 'content'],
          properties: {
            agentId: {
              type: 'string',
              enum: ['orchestrator', 'business-analyst', 'crm-agent', 'marketing-agent', 'shorts-agent', 'operations-agent'],
              example: 'orchestrator',
            },
            name: { type: 'string', example: '기본 오케스트레이션 프롬프트' },
            content: { type: 'string', example: '당신은 1인 창업자 AI 활용 시스템의 오케스트레이터입니다...' },
          },
        },
        Prompt: {
          allOf: [
            { $ref: '#/components/schemas/PromptInput' },
            {
              type: 'object',
              properties: {
                id: { type: 'string' },
                userId: { type: 'string' },
                isActive: { type: 'boolean', example: false },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
              },
            },
          ],
        },
        // ── Shorts ───────────────────────────────────────────
        ShortsGenerateInput: {
          type: 'object',
          required: ['topic', 'targetAudience', 'duration', 'style'],
          properties: {
            topic: { type: 'string', example: '1인 창업자를 위한 AI 활용법' },
            targetAudience: { type: 'string', example: '소상공인' },
            duration: { type: 'integer', enum: [15, 30, 60], example: 30 },
            style: { type: 'string', enum: ['informative', 'entertaining', 'promotional'], example: 'informative' },
          },
        },
        ShortsSaveInput: {
          allOf: [
            { $ref: '#/components/schemas/ShortsGenerateInput' },
            {
              type: 'object',
              properties: {
                title: { type: 'string', example: 'AI로 하루 2시간 아끼는 법' },
                script: { type: 'string', example: '안녕하세요...' },
                scenes: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      order: { type: 'integer' },
                      duration: { type: 'number' },
                      narration: { type: 'string' },
                      visualNote: { type: 'string' },
                    },
                  },
                },
                hashtags: { type: 'array', items: { type: 'string' }, example: ['AI', '창업'] },
                thumbnailText: { type: 'string', example: 'AI 활용의 모든 것' },
                callToAction: { type: 'string', example: '구독 & 좋아요!' },
              },
            },
          ],
        },
        ShortsUpdateInput: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            script: { type: 'string' },
            scenes: { type: 'array', items: { type: 'object' } },
            hashtags: { type: 'array', items: { type: 'string' } },
            thumbnailText: { type: 'string' },
            callToAction: { type: 'string' },
          },
        },
        Shorts: {
          allOf: [
            { $ref: '#/components/schemas/ShortsSaveInput' },
            {
              type: 'object',
              properties: {
                id: { type: 'string' },
                userId: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
              },
            },
          ],
        },
        // ── Inventory ─────────────────────────────────────────
        InventoryInput: {
          type: 'object',
          required: ['productName', 'quantity', 'unit'],
          properties: {
            productName: { type: 'string', example: '노트북 파우치' },
            sku: { type: 'string', example: 'SKU-001' },
            quantity: { type: 'integer', example: 100 },
            unit: { type: 'string', example: '개' },
            unitCost: { type: 'number', example: 15000 },
            category: { type: 'string', example: '전자제품' },
            averageDailyUsage: { type: 'number', example: 5 },
            leadTimeDays: { type: 'integer', example: 3 },
            safetyStockDays: { type: 'integer', example: 7 },
          },
        },
        // ── Orchestration ─────────────────────────────────────
        PipelineStep: {
          type: 'object',
          required: ['order', 'agentId', 'agentName'],
          properties: {
            order: { type: 'integer', example: 0 },
            agentId: { type: 'string', example: 'business-analyst' },
            agentName: { type: 'string', example: '비즈니스 분석가' },
            promptId: { type: 'string', nullable: true },
          },
        },
        OrchestrationInput: {
          type: 'object',
          required: ['name', 'steps'],
          properties: {
            name: { type: 'string', example: '전체 비즈니스 분석 파이프라인' },
            description: { type: 'string', example: '시장/경쟁사/CRM 순서로 분석하는 파이프라인' },
            steps: { type: 'array', items: { $ref: '#/components/schemas/PipelineStep' } },
          },
        },
        OrchestrationPipeline: {
          allOf: [
            { $ref: '#/components/schemas/OrchestrationInput' },
            {
              type: 'object',
              properties: {
                id: { type: 'string' },
                userId: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
              },
            },
          ],
        },
        RunLog: {
          type: 'object',
          properties: {
            stepOrder: { type: 'integer' },
            agentId: { type: 'string' },
            agentName: { type: 'string' },
            status: { type: 'string', enum: ['running', 'completed', 'failed'] },
            input: { type: 'string' },
            output: { type: 'string' },
            error: { type: 'string', nullable: true },
            timestamp: { type: 'string', format: 'date-time' },
          },
        },
        PipelineRun: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            pipelineId: { type: 'string' },
            userId: { type: 'string' },
            pipelineName: { type: 'string' },
            status: { type: 'string', enum: ['running', 'completed', 'failed'] },
            input: { type: 'string' },
            logs: { type: 'array', items: { $ref: '#/components/schemas/RunLog' } },
            startedAt: { type: 'string', format: 'date-time' },
            completedAt: { type: 'string', format: 'date-time', nullable: true },
          },
        },
        // ── Pagination ────────────────────────────────────────
        PaginatedResponse: {
          type: 'object',
          properties: {
            data: { type: 'array', items: {} },
            hasMore: { type: 'boolean' },
            nextCursor: { type: 'string', nullable: true },
          },
        },
      },
    },
    security: [],
    paths: {
      // ── Health ────────────────────────────────────────────
      '/api/health': {
        get: {
          tags: ['Health'],
          summary: '서버 상태 확인',
          responses: {
            200: { description: '서버 정상 동작' },
          },
        },
      },
      // ── Auth ──────────────────────────────────────────────
      '/api/auth/signup': {
        post: {
          tags: ['Auth'],
          summary: '회원가입',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/SignupRequest' } } },
          },
          responses: {
            201: { description: '가입 성공', content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthTokens' } } } },
            409: { description: '이메일 중복' },
          },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: '로그인',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } },
          },
          responses: {
            200: { description: '로그인 성공', content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthTokens' } } } },
            401: { description: '인증 실패' },
          },
        },
      },
      '/api/auth/logout': {
        post: {
          tags: ['Auth'],
          summary: '로그아웃',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: '로그아웃 성공' },
          },
        },
      },
      '/api/auth/refresh': {
        post: {
          tags: ['Auth'],
          summary: '액세스 토큰 갱신',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', properties: { refreshToken: { type: 'string' } } } } },
          },
          responses: {
            200: { description: '토큰 갱신 성공' },
          },
        },
      },
      '/api/auth/profile': {
        get: {
          tags: ['Auth'],
          summary: '프로필 조회',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: '프로필 정보' } },
        },
        put: {
          tags: ['Auth'],
          summary: '프로필 수정',
          security: [{ bearerAuth: [] }],
          requestBody: {
            content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' } } } } },
          },
          responses: { 200: { description: '수정 성공' } },
        },
      },
      '/api/auth/password': {
        put: {
          tags: ['Auth'],
          summary: '비밀번호 변경',
          security: [{ bearerAuth: [] }],
          requestBody: {
            content: { 'application/json': { schema: { type: 'object', required: ['currentPassword', 'newPassword'], properties: { currentPassword: { type: 'string' }, newPassword: { type: 'string' } } } } },
          },
          responses: { 200: { description: '변경 성공' }, 401: { description: '현재 비밀번호 불일치' } },
        },
      },
      // ── Business ──────────────────────────────────────────
      '/api/business/dashboard': {
        get: {
          tags: ['Business'],
          summary: '대시보드 KPI 조회',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: '고객/캠페인/업무 집계 데이터' } },
        },
      },
      '/api/business/report': {
        get: {
          tags: ['Business'],
          summary: '종합 비즈니스 보고서 생성 (AI)',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: 'AI 생성 종합 보고서' } },
        },
      },
      '/api/business/market-analysis': {
        post: {
          tags: ['Business'],
          summary: '시장 분석 생성 (AI)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', required: ['title', 'industry', 'targetMarket'], properties: { title: { type: 'string', example: '국내 SaaS 시장 분석' }, industry: { type: 'string', example: 'SaaS' }, targetMarket: { type: 'string', example: '중소기업' } } } } },
          },
          responses: { 201: { description: '분석 생성 성공' } },
        },
        get: {
          tags: ['Business'],
          summary: '시장 분석 목록 조회',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: '시장 분석 목록' } },
        },
      },
      '/api/business/market-analysis/{id}': {
        get: {
          tags: ['Business'],
          summary: '시장 분석 단건 조회',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '시장 분석 상세' }, 404: { description: '없음' } },
        },
        put: {
          tags: ['Business'],
          summary: '시장 분석 수정',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '수정 성공' } },
        },
        delete: {
          tags: ['Business'],
          summary: '시장 분석 삭제',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '삭제 성공' } },
        },
      },
      '/api/business/competitor-analysis': {
        post: {
          tags: ['Business'],
          summary: '경쟁사 분석 생성 (AI)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', required: ['myBusiness', 'competitors'], properties: { myBusiness: { type: 'string', example: '우리 서비스 설명' }, competitors: { type: 'array', items: { type: 'string' }, example: ['경쟁사A', '경쟁사B'] } } } } },
          },
          responses: { 201: { description: '분석 생성 성공' } },
        },
        get: {
          tags: ['Business'],
          summary: '경쟁사 분석 목록 조회',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: '목록' } },
        },
      },
      '/api/business/competitor-analysis/{id}': {
        get: {
          tags: ['Business'],
          summary: '경쟁사 분석 단건 조회',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '경쟁사 분석 상세' }, 404: { description: '없음' } },
        },
      },
      '/api/business/financial-forecast': {
        post: {
          tags: ['Business'],
          summary: '재무 예측 생성 (AI)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', required: ['revenue', 'costs', 'periods'], properties: { revenue: { type: 'array', items: { type: 'number' }, example: [1000000, 1200000] }, costs: { type: 'array', items: { type: 'number' }, example: [800000, 900000] }, periods: { type: 'array', items: { type: 'string' }, example: ['2026-01', '2026-02'] } } } } },
          },
          responses: { 201: { description: '예측 생성 성공' } },
        },
        get: {
          tags: ['Business'],
          summary: '재무 예측 목록 조회',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: '목록' } },
        },
      },
      '/api/business/financial-forecast/{id}': {
        get: {
          tags: ['Business'],
          summary: '재무 예측 단건 조회',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '재무 예측 상세' }, 404: { description: '없음' } },
        },
      },
      // ── CRM ───────────────────────────────────────────────
      '/api/crm': {
        post: {
          tags: ['CRM'],
          summary: '고객 생성',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/CustomerInput' } } },
          },
          responses: {
            201: { description: '고객 등록 성공', content: { 'application/json': { schema: { $ref: '#/components/schemas/Customer' } } } },
            409: { description: '이메일 중복' },
          },
        },
        get: {
          tags: ['CRM'],
          summary: '고객 목록 조회',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'segment', in: 'query', schema: { type: 'string', enum: ['vip', 'regular', 'new', 'at_risk'] } },
            { name: 'search', in: 'query', schema: { type: 'string' }, description: '이름/이메일/회사 검색' },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
            { name: 'cursor', in: 'query', schema: { type: 'string' } },
          ],
          responses: {
            200: { description: '고객 목록 (페이지네이션)', content: { 'application/json': { schema: { $ref: '#/components/schemas/PaginatedResponse' } } } },
          },
        },
      },
      '/api/crm/{id}': {
        get: {
          tags: ['CRM'],
          summary: '고객 단건 조회',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '고객 상세' }, 404: { description: '없음' } },
        },
        put: {
          tags: ['CRM'],
          summary: '고객 정보 수정',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: {
            content: { 'application/json': { schema: { $ref: '#/components/schemas/CustomerInput' } } },
          },
          responses: { 200: { description: '수정 성공' } },
        },
        delete: {
          tags: ['CRM'],
          summary: '고객 삭제',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '삭제 성공' } },
        },
      },
      '/api/crm/{id}/analyze': {
        post: {
          tags: ['CRM'],
          summary: 'AI 고객 분석 (이탈 위험 + 업셀링 기회)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'AI 분석 결과', content: { 'application/json': { schema: { type: 'object', properties: { churnRisk: { type: 'object' }, upsellOpportunity: { type: 'object' } } } } } },
          },
        },
      },
      // ── Marketing ─────────────────────────────────────────
      '/api/marketing/campaigns': {
        post: {
          tags: ['Marketing'],
          summary: '캠페인 생성',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/CampaignInput' } } },
          },
          responses: { 201: { description: '캠페인 생성 성공', content: { 'application/json': { schema: { $ref: '#/components/schemas/Campaign' } } } } },
        },
        get: {
          tags: ['Marketing'],
          summary: '캠페인 목록 조회',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['draft', 'active', 'paused', 'completed', 'cancelled'] } },
            { name: 'channel', in: 'query', schema: { type: 'string', enum: ['email', 'sms', 'sns', 'search_ad', 'display'] } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
          ],
          responses: { 200: { description: '캠페인 목록', content: { 'application/json': { schema: { $ref: '#/components/schemas/PaginatedResponse' } } } } },
        },
      },
      '/api/marketing/campaigns/{id}': {
        get: {
          tags: ['Marketing'],
          summary: '캠페인 단건 조회 (ROI 포함)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '캠페인 상세 + ROI 자동 계산' } },
        },
        put: {
          tags: ['Marketing'],
          summary: '캠페인 수정',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/CampaignInput' } } } },
          responses: { 200: { description: '수정 성공' } },
        },
        delete: {
          tags: ['Marketing'],
          summary: '캠페인 삭제',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '삭제 성공' } },
        },
      },
      '/api/marketing/campaigns/{id}/audience-recommend': {
        get: {
          tags: ['Marketing'],
          summary: 'AI 타겟 오디언스 추천',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'AI 추천 타겟 오디언스' } },
        },
      },
      '/api/marketing/ai/copy': {
        post: {
          tags: ['Marketing'],
          summary: 'AI 광고 문구 생성',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', required: ['product', 'targetAudience', 'channels'], properties: { product: { type: 'string', example: '스마트 업무 관리 앱' }, targetAudience: { type: 'string', example: '1인 창업자' }, channels: { type: 'array', items: { type: 'string' }, example: ['sns', 'email'] } } } } },
          },
          responses: { 200: { description: 'AI 생성 광고 문구 목록' } },
        },
      },
      // ── Operations / Tasks ────────────────────────────────
      '/api/operations/tasks': {
        get: {
          tags: ['Operations'],
          summary: '업무 목록 조회',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['todo', 'in_progress', 'done', 'cancelled'] } },
            { name: 'priority', in: 'query', schema: { type: 'string', enum: ['low', 'medium', 'high'] } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
          ],
          responses: { 200: { description: '업무 목록' } },
        },
        post: {
          tags: ['Operations'],
          summary: '업무 생성',
          security: [{ bearerAuth: [] }],
          requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/TaskInput' } } } },
          responses: { 201: { description: '업무 생성 성공' } },
        },
      },
      '/api/operations/tasks/prioritize': {
        get: {
          tags: ['Operations'],
          summary: 'AI 업무 우선순위 추천 (아이젠하워 매트릭스)',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: 'AI 추천 우선순위 목록' } },
        },
      },
      '/api/operations/tasks/{id}': {
        get: {
          tags: ['Operations'],
          summary: '업무 단건 조회',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '업무 상세' } },
        },
        put: {
          tags: ['Operations'],
          summary: '업무 수정',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/TaskInput' } } } },
          responses: { 200: { description: '수정 성공' } },
        },
        delete: {
          tags: ['Operations'],
          summary: '업무 삭제',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '삭제 성공' } },
        },
      },
      // ── Operations / Inventory ────────────────────────────
      '/api/operations/inventory': {
        get: {
          tags: ['Operations'],
          summary: '재고 목록 조회',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: '재고 목록' } },
        },
        post: {
          tags: ['Operations'],
          summary: '재고 항목 생성',
          security: [{ bearerAuth: [] }],
          requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/InventoryInput' } } } },
          responses: { 201: { description: '재고 생성 성공' } },
        },
      },
      '/api/operations/inventory/{id}': {
        get: {
          tags: ['Operations'],
          summary: '재고 단건 조회',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '재고 상세' } },
        },
        put: {
          tags: ['Operations'],
          summary: '재고 정보 수정',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/InventoryInput' } } } },
          responses: { 200: { description: '수정 성공' } },
        },
        delete: {
          tags: ['Operations'],
          summary: '재고 삭제',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '삭제 성공' } },
        },
      },
      '/api/operations/inventory/{id}/quantity': {
        patch: {
          tags: ['Operations'],
          summary: '재고 수량 조정 (증감)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['quantity'], properties: { quantity: { type: 'integer', description: '증감량 (음수 허용)', example: -10 }, reason: { type: 'string', example: '판매 출고' } } } } } },
          responses: { 200: { description: '조정 성공' }, 400: { description: '재고 부족' } },
        },
      },
      '/api/operations/inventory/{id}/reorder-suggest': {
        get: {
          tags: ['Operations'],
          summary: 'AI 재주문 시점 제안',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'AI 재주문 제안 (reorderPoint, safetyStock, recommendedOrderQuantity)' } },
        },
      },
      // ── AI (Direct) ───────────────────────────────────────
      // ── Agents ───────────────────────────────────────────
      '/api/agents': {
        get: {
          tags: ['Agents'],
          summary: '에이전트 목록 조회 (기본 6종 + 사용자 추가)',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: '에이전트 목록', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Agent' } } } } },
          },
        },
        post: {
          tags: ['Agents'],
          summary: '에이전트 추가',
          security: [{ bearerAuth: [] }],
          requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/AgentInput' } } } },
          responses: {
            201: { description: '에이전트 추가 성공', content: { 'application/json': { schema: { $ref: '#/components/schemas/Agent' } } } },
            409: { description: '이름 중복' },
          },
        },
      },
      '/api/agents/{id}': {
        get: {
          tags: ['Agents'],
          summary: '에이전트 단건 조회',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '에이전트 상세' }, 404: { description: '없음' } },
        },
        put: {
          tags: ['Agents'],
          summary: '에이전트 수정 (기본 에이전트 불가)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/AgentInput' } } } },
          responses: { 200: { description: '수정 성공' }, 400: { description: '기본 에이전트 수정 불가' } },
        },
        delete: {
          tags: ['Agents'],
          summary: '에이전트 삭제 (기본 에이전트 불가)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '삭제 성공' }, 400: { description: '기본 에이전트 삭제 불가' } },
        },
      },
      // ── Prompts ──────────────────────────────────────────
      '/api/prompts': {
        post: {
          tags: ['Prompts'],
          summary: '프롬프트 생성',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/PromptInput' } } },
          },
          responses: {
            201: { description: '프롬프트 생성 성공', content: { 'application/json': { schema: { $ref: '#/components/schemas/Prompt' } } } },
          },
        },
        get: {
          tags: ['Prompts'],
          summary: '프롬프트 목록 조회',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'agentId', in: 'query', schema: { type: 'string', enum: ['orchestrator', 'business-analyst', 'crm-agent', 'marketing-agent', 'shorts-agent', 'operations-agent'] } },
          ],
          responses: {
            200: { description: '프롬프트 목록', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Prompt' } } } } },
          },
        },
      },
      '/api/prompts/{id}': {
        get: {
          tags: ['Prompts'],
          summary: '프롬프트 단건 조회',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '프롬프트 상세', content: { 'application/json': { schema: { $ref: '#/components/schemas/Prompt' } } } }, 404: { description: '없음' } },
        },
        put: {
          tags: ['Prompts'],
          summary: '프롬프트 수정',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: {
            content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' }, content: { type: 'string' } } } } },
          },
          responses: { 200: { description: '수정 성공' } },
        },
        delete: {
          tags: ['Prompts'],
          summary: '프롬프트 삭제',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '삭제 성공' } },
        },
      },
      '/api/prompts/{id}/activate': {
        post: {
          tags: ['Prompts'],
          summary: '활성 프롬프트 설정 (동일 에이전트 내 단일 활성)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '활성화 성공', content: { 'application/json': { schema: { $ref: '#/components/schemas/Prompt' } } } } },
        },
      },
      // ── Shorts ───────────────────────────────────────────
      '/api/shorts/generate': {
        post: {
          tags: ['Shorts'],
          summary: 'AI 숏폼 스크립트 생성 (저장 없음)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ShortsGenerateInput' } } },
          },
          responses: { 200: { description: 'AI 생성 숏폼 스크립트 (scenes, hashtags 등)' } },
        },
      },
      '/api/shorts': {
        post: {
          tags: ['Shorts'],
          summary: '숏폼 저장',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ShortsSaveInput' } } },
          },
          responses: { 201: { description: '저장 성공', content: { 'application/json': { schema: { $ref: '#/components/schemas/Shorts' } } } } },
        },
        get: {
          tags: ['Shorts'],
          summary: '숏폼 목록 조회',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
            { name: 'cursor', in: 'query', schema: { type: 'string' } },
          ],
          responses: { 200: { description: '숏폼 목록 (페이지네이션)', content: { 'application/json': { schema: { $ref: '#/components/schemas/PaginatedResponse' } } } } },
        },
      },
      '/api/shorts/{id}': {
        get: {
          tags: ['Shorts'],
          summary: '숏폼 단건 조회',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '숏폼 상세', content: { 'application/json': { schema: { $ref: '#/components/schemas/Shorts' } } } }, 404: { description: '없음' } },
        },
        put: {
          tags: ['Shorts'],
          summary: '숏폼 수정',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/ShortsUpdateInput' } } } },
          responses: { 200: { description: '수정 성공' } },
        },
        delete: {
          tags: ['Shorts'],
          summary: '숏폼 삭제',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '삭제 성공' } },
        },
      },
      // ── AI (Direct) ───────────────────────────────────────
      '/api/ai/market-analysis': { post: { tags: ['AI'], summary: 'AI 시장 분석 직접 호출', security: [{ bearerAuth: [] }], responses: { 200: { description: 'AI 분석 결과' } } } },
      '/api/ai/competitor-analysis': { post: { tags: ['AI'], summary: 'AI 경쟁사 분석 직접 호출', security: [{ bearerAuth: [] }], responses: { 200: { description: 'AI 분석 결과' } } } },
      '/api/ai/financial-forecast': { post: { tags: ['AI'], summary: 'AI 재무 예측 직접 호출', security: [{ bearerAuth: [] }], responses: { 200: { description: 'AI 예측 결과' } } } },
      '/api/ai/churn-risk': { post: { tags: ['AI'], summary: 'AI 이탈 위험 분석', security: [{ bearerAuth: [] }], responses: { 200: { description: '이탈 위험 점수' } } } },
      '/api/ai/upsell-opportunity': { post: { tags: ['AI'], summary: 'AI 업셀링 기회 분석', security: [{ bearerAuth: [] }], responses: { 200: { description: '업셀링 기회 분석 결과' } } } },
      '/api/ai/marketing-copy': { post: { tags: ['AI'], summary: 'AI 마케팅 문구 생성', security: [{ bearerAuth: [] }], responses: { 200: { description: '생성된 마케팅 문구' } } } },
      '/api/ai/task-priority': { post: { tags: ['AI'], summary: 'AI 업무 우선순위 분석', security: [{ bearerAuth: [] }], responses: { 200: { description: '우선순위 분석 결과' } } } },
      '/api/ai/reorder-point': { post: { tags: ['AI'], summary: 'AI 재주문 시점 계산', security: [{ bearerAuth: [] }], responses: { 200: { description: '재주문 제안' } } } },
      // ── Orchestration ─────────────────────────────────────
      '/api/orchestration': {
        get: {
          tags: ['Orchestration'],
          summary: '파이프라인 목록 조회',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: '파이프라인 목록', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/OrchestrationPipeline' } } } } } },
        },
        post: {
          tags: ['Orchestration'],
          summary: '파이프라인 생성',
          security: [{ bearerAuth: [] }],
          requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/OrchestrationInput' } } } },
          responses: { 201: { description: '생성 성공', content: { 'application/json': { schema: { $ref: '#/components/schemas/OrchestrationPipeline' } } } } },
        },
      },
      '/api/orchestration/{id}': {
        get: {
          tags: ['Orchestration'],
          summary: '파이프라인 단건 조회',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '파이프라인 상세', content: { 'application/json': { schema: { $ref: '#/components/schemas/OrchestrationPipeline' } } } }, 404: { description: '없음' } },
        },
        put: {
          tags: ['Orchestration'],
          summary: '파이프라인 수정',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/OrchestrationInput' } } } },
          responses: { 200: { description: '수정 성공' } },
        },
        delete: {
          tags: ['Orchestration'],
          summary: '파이프라인 삭제',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '삭제 성공' } },
        },
      },
      '/api/orchestration/{id}/run': {
        post: {
          tags: ['Orchestration'],
          summary: '파이프라인 실행',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['input'], properties: { input: { type: 'string', description: '파이프라인에 전달할 입력값' } } } } } },
          responses: { 200: { description: '실행 결과', content: { 'application/json': { schema: { $ref: '#/components/schemas/PipelineRun' } } } } },
        },
      },
      '/api/orchestration/{id}/runs': {
        get: {
          tags: ['Orchestration'],
          summary: '파이프라인 실행 기록 조회',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: '실행 기록 목록', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/PipelineRun' } } } } } },
        },
      },
    },
  },
  apis: [],
};

export const swaggerSpec = swaggerJsdoc(options);
