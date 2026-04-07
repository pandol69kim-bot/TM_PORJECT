import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { AuthRequest, ApiResponse } from '../types';

export const signup = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      res.status(400).json({ success: false, error: 'MISSING_FIELDS' });
      return;
    }
    const result = await authService.signup(name, email, password);
    const response: ApiResponse = { success: true, data: result };
    res.status(201).json(response);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'SIGNUP_FAILED';
    const status = message === 'EMAIL_ALREADY_EXISTS' ? 409 : 500;
    res.status(status).json({ success: false, error: message });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ success: false, error: 'MISSING_FIELDS' });
      return;
    }
    const result = await authService.login(email, password);
    res.json({ success: true, data: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'LOGIN_FAILED';
    const status = message === 'INVALID_CREDENTIALS' ? 401 : 500;
    res.status(status).json({ success: false, error: message });
  }
};

export const logout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const token = req.headers.authorization!.split(' ')[1];
    await authService.logout(token, req.user!.id);
    res.json({ success: true, message: 'Logged out' });
  } catch {
    res.status(500).json({ success: false, error: 'LOGOUT_FAILED' });
  }
};

export const refresh = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(400).json({ success: false, error: 'MISSING_REFRESH_TOKEN' });
      return;
    }
    const result = await authService.refresh(refreshToken);
    res.json({ success: true, data: result });
  } catch {
    res.status(401).json({ success: false, error: 'INVALID_REFRESH_TOKEN' });
  }
};

export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const profile = await authService.getProfile(req.user!.id);
    if (!profile) {
      res.status(404).json({ success: false, error: 'USER_NOT_FOUND' });
      return;
    }
    res.json({ success: true, data: profile });
  } catch {
    res.status(500).json({ success: false, error: 'FETCH_PROFILE_FAILED' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, settings } = req.body;
    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (settings !== undefined) updates.settings = settings;
    await authService.updateProfile(req.user!.id, updates);
    res.json({ success: true, message: 'Profile updated' });
  } catch {
    res.status(500).json({ success: false, error: 'UPDATE_PROFILE_FAILED' });
  }
};

export const updatePassword = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      res.status(400).json({ success: false, error: 'MISSING_FIELDS' });
      return;
    }
    await authService.updatePassword(req.user!.id, currentPassword, newPassword);
    res.json({ success: true, message: 'Password updated' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'UPDATE_PASSWORD_FAILED';
    const status = message === 'INVALID_CREDENTIALS' ? 401 : 500;
    res.status(status).json({ success: false, error: message });
  }
};
