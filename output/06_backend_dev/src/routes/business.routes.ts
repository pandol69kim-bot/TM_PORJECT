import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { MarketAnalysisInputSchema } from '../models/marketAnalysis.schema';
import { CompetitorAnalysisInputSchema } from '../models/competitor.schema';
import { FinancialDataInputSchema } from '../models/financial.schema';
import {
  getDashboard,
  getReport,
  createMarketAnalysis,
  getMarketAnalyses,
  getMarketAnalysis,
  updateMarketAnalysis,
  deleteMarketAnalysis,
  createCompetitorAnalysis,
  getCompetitorAnalyses,
  getCompetitorAnalysis,
  createFinancialForecast,
  getFinancialForecasts,
  getFinancialForecast,
} from '../controllers/business.controller';

const router = Router();
router.use(authenticate);

// 대시보드 & 보고서
router.get('/dashboard', getDashboard);
router.get('/report', getReport);

// 시장 분석
router.post('/market-analysis', validate(MarketAnalysisInputSchema), createMarketAnalysis);
router.get('/market-analysis', getMarketAnalyses);
router.get('/market-analysis/:id', getMarketAnalysis);
router.put('/market-analysis/:id', updateMarketAnalysis);
router.delete('/market-analysis/:id', deleteMarketAnalysis);

// 경쟁사 분석
router.post('/competitor-analysis', validate(CompetitorAnalysisInputSchema), createCompetitorAnalysis);
router.get('/competitor-analysis', getCompetitorAnalyses);
router.get('/competitor-analysis/:id', getCompetitorAnalysis);

// 재무 예측
router.post('/financial-forecast', validate(FinancialDataInputSchema), createFinancialForecast);
router.get('/financial-forecast', getFinancialForecasts);
router.get('/financial-forecast/:id', getFinancialForecast);

export default router;
