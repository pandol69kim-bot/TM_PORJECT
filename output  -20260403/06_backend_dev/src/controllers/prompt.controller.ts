import { Response } from 'express';
import { AuthRequest } from '../types';
import { promptService } from '../services/prompt.service';
import { sendSuccess, sendError } from '../utils/response';
import { logger } from '../utils/logger';
import type { PromptFilters } from '../models/prompt.schema';

const handleError = (res: Response, err: unknown, defaultCode = 'PROMPT_ERROR'): void => {
  logger.error({ message: 'PromptController error', error: err });
  const message = err instanceof Error ? err.message : defaultCode;
  if (message === 'FORBIDDEN') { sendError(res, 'FORBIDDEN', '접근 권한이 없습니다', undefined, 403); return; }
  if (message === 'NOT_FOUND') { sendError(res, 'NOT_FOUND', '프롬프트를 찾을 수 없습니다', undefined, 404); return; }
  sendError(res, defaultCode, message, undefined, 500);
};

export const createPrompt = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await promptService.createPrompt(req.user!.id, req.body);
    sendSuccess(res, result, '프롬프트가 생성되었습니다', 201);
  } catch (err) { handleError(res, err, 'CREATE_PROMPT_ERROR'); }
};

export const getPrompts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const filters: PromptFilters = {
      agentId: req.query.agentId as PromptFilters['agentId'],
    };
    const result = await promptService.getPrompts(req.user!.id, filters);
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_PROMPTS_ERROR'); }
};

export const getPrompt = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await promptService.getPrompt(req.user!.id, String(req.params.id));
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_PROMPT_ERROR'); }
};

export const updatePrompt = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await promptService.updatePrompt(req.user!.id, String(req.params.id), req.body);
    sendSuccess(res, result, '프롬프트가 수정되었습니다');
  } catch (err) { handleError(res, err, 'UPDATE_PROMPT_ERROR'); }
};

export const deletePrompt = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await promptService.deletePrompt(req.user!.id, String(req.params.id));
    sendSuccess(res, null, '프롬프트가 삭제되었습니다');
  } catch (err) { handleError(res, err, 'DELETE_PROMPT_ERROR'); }
};

export const activatePrompt = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await promptService.activatePrompt(req.user!.id, String(req.params.id));
    sendSuccess(res, result, '활성 프롬프트가 설정되었습니다');
  } catch (err) { handleError(res, err, 'ACTIVATE_PROMPT_ERROR'); }
};
