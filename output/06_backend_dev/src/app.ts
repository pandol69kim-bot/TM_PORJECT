import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { config } from './config';
import { requestLogger } from './middleware/logger.middleware';
import { notFoundHandler, errorHandler } from './middleware/errorHandler';
import { swaggerSpec } from './config/swagger';
import healthRoutes from './routes/health.routes';
import authRoutes from './routes/auth.routes';
import aiRoutes from './routes/ai.routes';
import businessRoutes from './routes/business.routes';
import crmRoutes from './routes/crm.routes';
import marketingRoutes from './routes/marketing.routes';
import operationsRoutes from './routes/operations.routes';
import shortsRoutes from './routes/shorts.routes';
import promptRoutes from './routes/prompt.routes';
import agentRoutes from './routes/agent.routes';
import orchestrationRoutes from './routes/orchestration.routes';

export const createApp = () => {
  const app = express();

  // 보안 헤더
  app.use(helmet());

  // CORS
  app.use(cors({
    origin: config.corsOrigin.split(',').map((o) => o.trim()),
    credentials: true,
  }));

  // JSON 파싱
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // 요청 로깅
  app.use(requestLogger);

  // 글로벌 Rate Limit (개발 환경에서는 비활성화)
  if (config.nodeEnv !== 'development') {
    app.use(rateLimit({
      windowMs: config.rateLimit.windowMs,
      max: config.rateLimit.maxRequests,
      standardHeaders: true,
      legacyHeaders: false,
      message: { success: false, error: { code: 'TOO_MANY_REQUESTS', message: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.' } },
    }));
  }

  // Swagger UI (개발 환경)
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customSiteTitle: '1인 창업자 AI 시스템 API',
    swaggerOptions: { persistAuthorization: true },
  }));
  app.get('/api-docs.json', (_req, res) => { res.json(swaggerSpec); });

  // 라우터 등록
  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/business', businessRoutes);
  app.use('/api/crm', crmRoutes);
  app.use('/api/marketing', marketingRoutes);
  app.use('/api/operations', operationsRoutes);
  app.use('/api/shorts', shortsRoutes);
  app.use('/api/prompts', promptRoutes);
  app.use('/api/agents', agentRoutes);
  app.use('/api/orchestration', orchestrationRoutes);

  // 404 핸들러
  app.use(notFoundHandler);

  // 글로벌 에러 핸들러
  app.use(errorHandler);

  return app;
};
