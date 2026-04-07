import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate } from '../middleware/auth.middleware';
import {
  marketAnalysis,
  competitorAnalysis,
  financialForecast,
  churnRisk,
  upsellOpportunity,
  marketingCopy,
  taskPriority,
  reorderPoint,
} from '../controllers/ai.controller';

// AI 전용 Rate Limit: 분당 10회
const aiRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'AI_RATE_LIMIT', message: 'AI API 호출 한도를 초과했습니다. 1분 후 다시 시도해주세요.' },
  },
});

const router = Router();

router.use(authenticate);
router.use(aiRateLimit);

router.post('/market-analysis', marketAnalysis);
router.post('/competitor-analysis', competitorAnalysis);
router.post('/financial-forecast', financialForecast);
router.post('/churn-risk', churnRisk);
router.post('/upsell-opportunity', upsellOpportunity);
router.post('/marketing-copy', marketingCopy);
router.post('/task-priority', taskPriority);
router.post('/reorder-point', reorderPoint);

export default router;
