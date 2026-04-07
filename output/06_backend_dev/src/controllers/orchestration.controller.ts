import { Response } from 'express';
import { AuthRequest } from '../types';
import { orchestrationService } from '../services/orchestration.service';
import { sendSuccess, sendError } from '../utils/response';
import { logger } from '../utils/logger';

const handleError = (res: Response, err: unknown, defaultCode = 'ORCHESTRATION_ERROR'): void => {
  logger.error({ message: 'OrchestrationController error', error: err });
  const message = err instanceof Error ? err.message : defaultCode;
  if (message === 'FORBIDDEN') { sendError(res, 'FORBIDDEN', '접근 권한이 없습니다', undefined, 403); return; }
  if (message === 'NOT_FOUND') { sendError(res, 'NOT_FOUND', '파이프라인을 찾을 수 없습니다', undefined, 404); return; }
  sendError(res, defaultCode, message, undefined, 500);
};

export const getPipelines = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await orchestrationService.getPipelines(req.user!.id);
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_PIPELINES_ERROR'); }
};

export const createPipeline = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await orchestrationService.createPipeline(req.user!.id, req.body);
    sendSuccess(res, result, '파이프라인이 생성되었습니다', 201);
  } catch (err) { handleError(res, err, 'CREATE_PIPELINE_ERROR'); }
};

export const getPipeline = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await orchestrationService.getPipeline(req.user!.id, String(req.params.id));
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_PIPELINE_ERROR'); }
};

export const updatePipeline = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await orchestrationService.updatePipeline(req.user!.id, String(req.params.id), req.body);
    sendSuccess(res, result, '파이프라인이 수정되었습니다');
  } catch (err) { handleError(res, err, 'UPDATE_PIPELINE_ERROR'); }
};

export const deletePipeline = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await orchestrationService.deletePipeline(req.user!.id, String(req.params.id));
    sendSuccess(res, null, '파이프라인이 삭제되었습니다');
  } catch (err) { handleError(res, err, 'DELETE_PIPELINE_ERROR'); }
};

export const runPipeline = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await orchestrationService.runPipeline(req.user!.id, String(req.params.id), req.body);
    sendSuccess(res, result, '파이프라인 실행이 완료되었습니다');
  } catch (err) { handleError(res, err, 'RUN_PIPELINE_ERROR'); }
};

export const getRuns = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await orchestrationService.getRuns(req.user!.id, String(req.params.id));
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_RUNS_ERROR'); }
};
