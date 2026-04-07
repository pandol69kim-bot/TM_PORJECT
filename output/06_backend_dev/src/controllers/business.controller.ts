import { Response } from 'express';
import { AuthRequest } from '../types';
import { businessService } from '../services/business.service';
import { sendSuccess, sendError } from '../utils/response';
import { logger } from '../utils/logger';

const getLimit = (query: Record<string, unknown>): number =>
  parseInt(String(query.limit ?? '20'), 10);

const handleError = (res: Response, err: unknown, defaultCode = 'SERVER_ERROR'): void => {
  logger.error({ message: 'BusinessController error', error: err });
  const message = err instanceof Error ? err.message : defaultCode;
  if (message === 'FORBIDDEN') { sendError(res, 'FORBIDDEN', '접근 권한이 없습니다', undefined, 403); return; }
  if (message === 'NOT_FOUND') { sendError(res, 'NOT_FOUND', '데이터를 찾을 수 없습니다', undefined, 404); return; }
  sendError(res, defaultCode, message, undefined, 500);
};

// ── 대시보드 ─────────────────────────────────────────
export const getDashboard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = await businessService.getDashboardData(req.user!.id);
    sendSuccess(res, data);
  } catch (err) { handleError(res, err, 'DASHBOARD_ERROR'); }
};

// ── 종합 보고서 ──────────────────────────────────────
export const getReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = await businessService.generateReport(req.user!.id);
    sendSuccess(res, data);
  } catch (err) { handleError(res, err, 'REPORT_ERROR'); }
};

// ── 시장 분석 ────────────────────────────────────────
export const createMarketAnalysis = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await businessService.createMarketAnalysis(req.user!.id, req.body);
    sendSuccess(res, result, '시장 분석이 생성되었습니다', 201);
  } catch (err) { handleError(res, err, 'CREATE_MARKET_ANALYSIS_ERROR'); }
};

export const getMarketAnalyses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const limit = getLimit(req.query as Record<string, unknown>);
    const result = await businessService.getMarketAnalyses(req.user!.id, { limit });
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_MARKET_ANALYSES_ERROR'); }
};

export const getMarketAnalysis = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await businessService.getMarketAnalysis(req.user!.id, String(req.params.id));
    if (!result) { sendError(res, 'NOT_FOUND', '분석 결과를 찾을 수 없습니다', undefined, 404); return; }
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_MARKET_ANALYSIS_ERROR'); }
};

export const updateMarketAnalysis = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await businessService.updateMarketAnalysis(req.user!.id, String(req.params.id), req.body);
    sendSuccess(res, null, '시장 분석이 수정되었습니다');
  } catch (err) { handleError(res, err, 'UPDATE_MARKET_ANALYSIS_ERROR'); }
};

export const deleteMarketAnalysis = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await businessService.deleteMarketAnalysis(req.user!.id, String(req.params.id));
    sendSuccess(res, null, '시장 분석이 삭제되었습니다');
  } catch (err) { handleError(res, err, 'DELETE_MARKET_ANALYSIS_ERROR'); }
};

// ── 경쟁사 분석 ─────────────────────────────────────
export const createCompetitorAnalysis = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await businessService.createCompetitorAnalysis(req.user!.id, req.body);
    sendSuccess(res, result, '경쟁사 분석이 생성되었습니다', 201);
  } catch (err) { handleError(res, err, 'CREATE_COMPETITOR_ANALYSIS_ERROR'); }
};

export const getCompetitorAnalyses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const limit = getLimit(req.query as Record<string, unknown>);
    const result = await businessService.getCompetitorAnalyses(req.user!.id, { limit });
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_COMPETITOR_ANALYSES_ERROR'); }
};

export const getCompetitorAnalysis = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await businessService.getCompetitorAnalysis(req.user!.id, String(req.params.id));
    if (!result) { sendError(res, 'NOT_FOUND', '분석 결과를 찾을 수 없습니다', undefined, 404); return; }
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_COMPETITOR_ANALYSIS_ERROR'); }
};

// ── 재무 예측 ────────────────────────────────────────
export const createFinancialForecast = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await businessService.createFinancialForecast(req.user!.id, req.body);
    sendSuccess(res, result, '재무 예측이 생성되었습니다', 201);
  } catch (err) { handleError(res, err, 'CREATE_FINANCIAL_FORECAST_ERROR'); }
};

export const getFinancialForecasts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const limit = getLimit(req.query as Record<string, unknown>);
    const result = await businessService.getFinancialForecasts(req.user!.id, { limit });
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_FINANCIAL_FORECASTS_ERROR'); }
};

export const getFinancialForecast = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await businessService.getFinancialForecast(req.user!.id, String(req.params.id));
    if (!result) { sendError(res, 'NOT_FOUND', '예측 결과를 찾을 수 없습니다', undefined, 404); return; }
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_FINANCIAL_FORECAST_ERROR'); }
};
