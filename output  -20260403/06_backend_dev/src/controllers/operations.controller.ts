import { Response } from 'express';
import { AuthRequest } from '../types';
import { operationsService } from '../services/operations.service';
import { sendSuccess, sendError } from '../utils/response';
import { logger } from '../utils/logger';

const handleError = (res: Response, err: unknown, defaultCode = 'SERVER_ERROR'): void => {
  logger.error({ message: 'OperationsController error', error: err });
  const message = err instanceof Error ? err.message : defaultCode;
  if (message === 'FORBIDDEN') { sendError(res, 'FORBIDDEN', '접근 권한이 없습니다', undefined, 403); return; }
  if (message === 'NOT_FOUND') { sendError(res, 'NOT_FOUND', '데이터를 찾을 수 없습니다', undefined, 404); return; }
  if (message === 'INSUFFICIENT_STOCK') { sendError(res, 'INSUFFICIENT_STOCK', '재고가 부족합니다', undefined, 400); return; }
  sendError(res, defaultCode, message, undefined, 500);
};

// ── 업무 CRUD ────────────────────────────────────────
export const getTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const filters = {
      status: req.query.status as string | undefined,
      priority: req.query.priority as string | undefined,
      dueBefore: req.query.dueBefore as string | undefined,
      cursor: req.query.cursor as string | undefined,
      limit: parseInt(String(req.query.limit ?? '20'), 10),
    };
    const result = await operationsService.getTasks(
      req.user!.id,
      filters as Parameters<typeof operationsService.getTasks>[1],
    );
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_TASKS_ERROR'); }
};

export const getTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await operationsService.getTask(req.user!.id, req.params.id);
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_TASK_ERROR'); }
};

export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await operationsService.createTask(req.user!.id, req.body);
    sendSuccess(res, result, '업무가 생성되었습니다', 201);
  } catch (err) { handleError(res, err, 'CREATE_TASK_ERROR'); }
};

export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await operationsService.updateTask(req.user!.id, req.params.id, req.body);
    sendSuccess(res, result, '업무가 수정되었습니다');
  } catch (err) { handleError(res, err, 'UPDATE_TASK_ERROR'); }
};

export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await operationsService.deleteTask(req.user!.id, req.params.id);
    sendSuccess(res, null, '업무가 삭제되었습니다');
  } catch (err) { handleError(res, err, 'DELETE_TASK_ERROR'); }
};

export const prioritizeTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await operationsService.prioritizeTasks(req.user!.id);
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'PRIORITIZE_TASKS_ERROR'); }
};

// ── 재고 관리 ─────────────────────────────────────────
export const getInventory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await operationsService.getInventory(req.user!.id);
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_INVENTORY_ERROR'); }
};

export const getInventoryItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await operationsService.getInventoryItem(req.user!.id, req.params.id);
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_INVENTORY_ITEM_ERROR'); }
};

export const createInventoryItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await operationsService.createInventoryItem(req.user!.id, req.body);
    sendSuccess(res, result, '재고 항목이 생성되었습니다', 201);
  } catch (err) { handleError(res, err, 'CREATE_INVENTORY_ERROR'); }
};

export const updateInventoryItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await operationsService.updateInventoryItem(
      req.user!.id,
      req.params.id,
      req.body,
    );
    sendSuccess(res, result, '재고 항목이 수정되었습니다');
  } catch (err) { handleError(res, err, 'UPDATE_INVENTORY_ERROR'); }
};

export const adjustInventoryQuantity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await operationsService.adjustInventoryQuantity(
      req.user!.id,
      req.params.id,
      req.body.quantity,
    );
    sendSuccess(res, result, '재고 수량이 조정되었습니다');
  } catch (err) { handleError(res, err, 'ADJUST_INVENTORY_ERROR'); }
};

export const deleteInventoryItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await operationsService.deleteInventoryItem(req.user!.id, req.params.id);
    sendSuccess(res, null, '재고 항목이 삭제되었습니다');
  } catch (err) { handleError(res, err, 'DELETE_INVENTORY_ERROR'); }
};

export const suggestReorderPoints = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await operationsService.suggestReorderPoints(req.user!.id, req.params.id);
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'REORDER_SUGGEST_ERROR'); }
};
