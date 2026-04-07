import { Response } from 'express';
import { AuthRequest } from '../types';
import { crmService } from '../services/crm.service';
import { sendSuccess, sendError } from '../utils/response';
import { logger } from '../utils/logger';
import type { CustomerFilters } from '../models/customer.schema';

const handleError = (res: Response, err: unknown, defaultCode = 'CRM_ERROR'): void => {
  logger.error({ message: 'CRMController error', error: err });
  const message = err instanceof Error ? err.message : defaultCode;
  if (message === 'FORBIDDEN') { sendError(res, 'FORBIDDEN', '접근 권한이 없습니다', undefined, 403); return; }
  if (message === 'NOT_FOUND') { sendError(res, 'NOT_FOUND', '고객을 찾을 수 없습니다', undefined, 404); return; }
  if (message === 'EMAIL_ALREADY_EXISTS') { sendError(res, 'EMAIL_ALREADY_EXISTS', '이미 등록된 이메일입니다', undefined, 409); return; }
  sendError(res, defaultCode, message, undefined, 500);
};

export const createCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await crmService.createCustomer(req.user!.id, req.body);
    sendSuccess(res, result, '고객이 등록되었습니다', 201);
  } catch (err) { handleError(res, err, 'CREATE_CUSTOMER_ERROR'); }
};

export const getCustomers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const filters: CustomerFilters = {
      segment: req.query.segment as CustomerFilters['segment'],
      search: req.query.search as string | undefined,
      limit: req.query.limit ? parseInt(String(req.query.limit), 10) : 20,
      cursor: req.query.cursor as string | undefined,
    };
    const result = await crmService.getCustomers(req.user!.id, filters);
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_CUSTOMERS_ERROR'); }
};

export const getCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await crmService.getCustomer(req.user!.id, String(req.params.id));
    sendSuccess(res, result);
  } catch (err) { handleError(res, err, 'GET_CUSTOMER_ERROR'); }
};

export const updateCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await crmService.updateCustomer(req.user!.id, String(req.params.id), req.body);
    sendSuccess(res, null, '고객 정보가 수정되었습니다');
  } catch (err) { handleError(res, err, 'UPDATE_CUSTOMER_ERROR'); }
};

export const deleteCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await crmService.deleteCustomer(req.user!.id, String(req.params.id));
    sendSuccess(res, null, '고객이 삭제되었습니다');
  } catch (err) { handleError(res, err, 'DELETE_CUSTOMER_ERROR'); }
};

export const analyzeCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await crmService.analyzeCustomer(req.user!.id, String(req.params.id));
    sendSuccess(res, result, 'AI 고객 분석이 완료되었습니다');
  } catch (err) { handleError(res, err, 'ANALYZE_CUSTOMER_ERROR'); }
};
