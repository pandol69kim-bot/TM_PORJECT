import { Response } from 'express';
import { AuthRequest } from '../types';
import { marketingService } from '../services/marketing.service';
import { sendSuccess, sendError } from '../utils/response';
import { logger } from '../utils/logger';

const handleError = (res: Response, err: unknown, defaultCode = 'SERVER_ERROR'): void => {
  logger.error({ message: 'MarketingController error', error: err });
  const message = err instanceof Error ? err.message : defaultCode;
  if (message === 'FORBIDDEN') { sendError(res, 'FORBIDDEN', '접근 권한이 없습니다', undefined, 403); return; }
  if (message === 'NOT_FOUND') { sendError(res, 'NOT_FOUND', '캠페인을 찾을 수 없습니다', undefined, 404); return; }
  sendError(res, defaultCode, message, undefined, 500);
};

// ── 캠페인 CRUD ──────────────────────────────────────
export const createCampaign = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await marketingService.createCampaign(req.user!.id, req.body);
    sendSuccess(res, result, '캠페인이 생성되었습니다', 201);
  } catch (err) { handleError(res, err, 'CREATE_CAMPAIGN_ERROR'); }
};

export const getCampaigns = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const filters = {
      status: req.query.status as string | undefined,
      channel: req.query.channel as string | undefined,
      cursor: req.query.cursor as string | undefined,
      limit: parseInt(String(req.query.limit ?? '20'), 10),
    };
    const result = await marketingService.getCampaigns(req.user!.id, filters as Parameters<typeof marketingService.getCampaigns>[1]);
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_CAMPAIGNS_ERROR'); }
};

export const getCampaign = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await marketingService.getCampaign(req.user!.id, req.params.id);
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_CAMPAIGN_ERROR'); }
};

export const updateCampaign = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await marketingService.updateCampaign(req.user!.id, req.params.id, req.body);
    sendSuccess(res, result, '캠페인이 수정되었습니다');
  } catch (err) { handleError(res, err, 'UPDATE_CAMPAIGN_ERROR'); }
};

export const deleteCampaign = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await marketingService.deleteCampaign(req.user!.id, req.params.id);
    sendSuccess(res, null, '캠페인이 삭제되었습니다');
  } catch (err) { handleError(res, err, 'DELETE_CAMPAIGN_ERROR'); }
};

// ── AI 기능 ──────────────────────────────────────────
export const generateAICopy = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await marketingService.generateAICopy(req.user!.id, req.body);
    sendSuccess(res, result, 'AI 광고 문구가 생성되었습니다');
  } catch (err) { handleError(res, err, 'AI_COPY_ERROR'); }
};

export const recommendTargetAudience = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await marketingService.recommendTargetAudience(req.user!.id, req.params.id);
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'RECOMMEND_AUDIENCE_ERROR'); }
};
