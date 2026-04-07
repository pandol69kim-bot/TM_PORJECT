import { Response } from 'express';
import { AuthRequest } from '../types';
import { aiService } from '../services/ai.service';
import { sendSuccess, sendError } from '../utils/response';
import { logger } from '../utils/logger';

const handleAIError = (res: Response, err: unknown): void => {
  logger.error({ message: 'AI service error', error: err });
  const message = err instanceof Error ? err.message : 'AI_SERVICE_ERROR';
  sendError(res, 'AI_SERVICE_ERROR', message, undefined, 500);
};

export const marketAnalysis = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { industry, targetMarket } = req.body;
    const result = await aiService.generateMarketAnalysis(industry, targetMarket);
    sendSuccess(res, result, '시장 분석이 완료되었습니다');
  } catch (err) { handleAIError(res, err); }
};

export const competitorAnalysis = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { competitors, myBusiness } = req.body;
    const result = await aiService.generateCompetitorAnalysis(competitors, myBusiness);
    sendSuccess(res, result, '경쟁사 분석이 완료되었습니다');
  } catch (err) { handleAIError(res, err); }
};

export const financialForecast = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await aiService.generateFinancialForecast(req.body);
    sendSuccess(res, result, '재무 예측이 완료되었습니다');
  } catch (err) { handleAIError(res, err); }
};

export const churnRisk = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await aiService.predictChurnRisk(req.body);
    sendSuccess(res, result, '고객 이탈 위험 분석이 완료되었습니다');
  } catch (err) { handleAIError(res, err); }
};

export const upsellOpportunity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await aiService.analyzeUpsellOpportunity(req.body);
    sendSuccess(res, result, '업셀링 기회 분석이 완료되었습니다');
  } catch (err) { handleAIError(res, err); }
};

export const marketingCopy = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { product, targetAudience, channels } = req.body;
    const result = await aiService.generateMarketingCopy(product, targetAudience, channels);
    sendSuccess(res, result, '마케팅 문구가 생성되었습니다');
  } catch (err) { handleAIError(res, err); }
};

export const taskPriority = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tasks } = req.body;
    const result = await aiService.prioritizeTasks(tasks);
    sendSuccess(res, result, '업무 우선순위 분석이 완료되었습니다');
  } catch (err) { handleAIError(res, err); }
};

export const reorderPoint = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await aiService.suggestReorderPoint(req.body);
    sendSuccess(res, result, '재주문 시점 분석이 완료되었습니다');
  } catch (err) { handleAIError(res, err); }
};
