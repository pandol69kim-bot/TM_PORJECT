import { Response } from 'express';
import { AuthRequest } from '../types';
import { shortsService } from '../services/shorts.service';
import { sendSuccess, sendError } from '../utils/response';
import { logger } from '../utils/logger';

const handleError = (res: Response, err: unknown, defaultCode = 'SERVER_ERROR'): void => {
  logger.error({ message: 'ShortsController error', error: err });
  const message = err instanceof Error ? err.message : defaultCode;
  if (message === 'FORBIDDEN') { sendError(res, 'FORBIDDEN', '접근 권한이 없습니다', undefined, 403); return; }
  if (message === 'NOT_FOUND') { sendError(res, 'NOT_FOUND', '쇼츠를 찾을 수 없습니다', undefined, 404); return; }
  sendError(res, defaultCode, message, undefined, 500);
};

// ── AI 생성 (저장 없음) ───────────────────────────────
export const generateShorts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await shortsService.generateContent(req.user!.id, req.body);
    sendSuccess(res, result, '쇼츠 콘텐츠가 생성되었습니다');
  } catch (err) { handleError(res, err, 'GENERATE_SHORTS_ERROR'); }
};

// ── 저장 ─────────────────────────────────────────────
export const saveShorts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await shortsService.saveShorts(req.user!.id, req.body);
    sendSuccess(res, result, '쇼츠가 저장되었습니다', 201);
  } catch (err) { handleError(res, err, 'SAVE_SHORTS_ERROR'); }
};

// ── 목록 조회 ────────────────────────────────────────
export const getShortsList = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await shortsService.getShortsList(req.user!.id);
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_SHORTS_LIST_ERROR'); }
};

// ── 단건 조회 ────────────────────────────────────────
export const getShortsItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await shortsService.getShortsItem(req.user!.id, req.params.id);
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_SHORTS_ERROR'); }
};

// ── 수정 ─────────────────────────────────────────────
export const updateShorts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await shortsService.updateShorts(req.user!.id, req.params.id, req.body);
    sendSuccess(res, result, '쇼츠가 수정되었습니다');
  } catch (err) { handleError(res, err, 'UPDATE_SHORTS_ERROR'); }
};

// ── 삭제 ─────────────────────────────────────────────
export const deleteShorts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await shortsService.deleteShorts(req.user!.id, req.params.id);
    sendSuccess(res, null, '쇼츠가 삭제되었습니다');
  } catch (err) { handleError(res, err, 'DELETE_SHORTS_ERROR'); }
};
