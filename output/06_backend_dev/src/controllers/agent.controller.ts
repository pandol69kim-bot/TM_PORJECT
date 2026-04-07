import { Response } from 'express';
import { AuthRequest } from '../types';
import { agentService } from '../services/agent.service';
import { sendSuccess, sendError } from '../utils/response';
import { logger } from '../utils/logger';

const handleError = (res: Response, err: unknown, defaultCode = 'AGENT_ERROR'): void => {
  logger.error({ message: 'AgentController error', error: err });
  const message = err instanceof Error ? err.message : defaultCode;
  if (message === 'FORBIDDEN')        { sendError(res, 'FORBIDDEN', '접근 권한이 없습니다', undefined, 403); return; }
  if (message === 'NOT_FOUND')        { sendError(res, 'NOT_FOUND', '에이전트를 찾을 수 없습니다', undefined, 404); return; }
  if (message === 'AGENT_NAME_EXISTS') { sendError(res, 'AGENT_NAME_EXISTS', '동일한 이름의 에이전트가 이미 존재합니다', undefined, 409); return; }
  if (message === 'BUILTIN_READONLY') { sendError(res, 'BUILTIN_READONLY', '기본 에이전트는 수정·삭제할 수 없습니다', undefined, 400); return; }
  sendError(res, defaultCode, message, undefined, 500);
};

export const getAgents = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await agentService.getAgents(req.user!.id);
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_AGENTS_ERROR'); }
};

export const createAgent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await agentService.createAgent(req.user!.id, req.body);
    sendSuccess(res, result, '에이전트가 추가되었습니다', 201);
  } catch (err) { handleError(res, err, 'CREATE_AGENT_ERROR'); }
};

export const getAgent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await agentService.getAgent(req.user!.id, String(req.params.id));
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_AGENT_ERROR'); }
};

export const updateAgent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await agentService.updateAgent(req.user!.id, String(req.params.id), req.body);
    sendSuccess(res, result, '에이전트가 수정되었습니다');
  } catch (err) { handleError(res, err, 'UPDATE_AGENT_ERROR'); }
};

export const deleteAgent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await agentService.deleteAgent(req.user!.id, String(req.params.id));
    sendSuccess(res, null, '에이전트가 삭제되었습니다');
  } catch (err) { handleError(res, err, 'DELETE_AGENT_ERROR'); }
};
