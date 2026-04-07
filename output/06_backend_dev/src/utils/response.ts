import { Response } from 'express';

export const sendSuccess = <T>(
  res: Response,
  data: T,
  message?: string,
  statusCode = 200,
): void => {
  res.status(statusCode).json({
    success: true,
    data,
    ...(message && { message }),
  });
};

export const sendError = (
  res: Response,
  code: string,
  message: string,
  details?: unknown,
  statusCode = 500,
): void => {
  const body: Record<string, unknown> = { success: false, error: { code, message } };
  if (details !== undefined) {
    (body.error as Record<string, unknown>).details = details;
  }
  res.status(statusCode).json(body);
};
