import { Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { authService } from '../services/auth.service';
import { AuthRequest } from '../types';

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ success: false, error: 'UNAUTHORIZED' });
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const blacklisted = await authService.isTokenBlacklisted(token);
    if (blacklisted) {
      res.status(401).json({ success: false, error: 'TOKEN_REVOKED' });
      return;
    }

    const payload = verifyAccessToken(token);
    req.user = { id: payload.userId, email: payload.email };
    next();
  } catch {
    res.status(401).json({ success: false, error: 'INVALID_TOKEN' });
  }
};
