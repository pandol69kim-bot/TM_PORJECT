import { db, FieldValue } from '../config/firebase';
import { hashPassword, comparePassword } from '../utils/password';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt';
import { queryDocuments, createDocument } from '../utils/firestore';
import { User, TokenBlacklist } from '../types/models';

export class AuthService {
  // ── signup ─────────────────────────────────────────
  async signup(
    name: string,
    email: string,
    password: string,
  ): Promise<{ accessToken: string; refreshToken: string; userId: string }> {
    const existing = await queryDocuments<User>('users', [
      { field: 'email', operator: '==', value: email },
    ]);
    if (existing.length > 0) {
      throw new Error('EMAIL_ALREADY_EXISTS');
    }

    const passwordHash = await hashPassword(password);
    const userId = await createDocument<User>('users', {
      email,
      passwordHash,
      name,
      role: 'user' as const,
      settings: { notifications: true, theme: 'light' as const, language: 'ko' },
    });

    const accessToken = generateAccessToken({ userId, email, role: 'user' });
    const refreshToken = generateRefreshToken({ userId, email, role: 'user' });
    return { accessToken, refreshToken, userId };
  }

  // ── login ──────────────────────────────────────────
  async login(
    email: string,
    password: string,
  ): Promise<{ accessToken: string; refreshToken: string; userId: string }> {
    const users = await queryDocuments<User>('users', [
      { field: 'email', operator: '==', value: email },
    ]);
    if (users.length === 0) {
      throw new Error('INVALID_CREDENTIALS');
    }

    const user = users[0];
    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) {
      throw new Error('INVALID_CREDENTIALS');
    }

    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    return { accessToken, refreshToken, userId: user.id };
  }

  // ── logout ─────────────────────────────────────────
  async logout(token: string, userId: string): Promise<void> {
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15분 후 만료
    await createDocument<TokenBlacklist>('tokenBlacklist', {
      token,
      userId,
      expiresAt: expiresAt as unknown as import('firebase-admin').firestore.Timestamp,
    });
  }

  // ── refresh ────────────────────────────────────────
  async refresh(
    refreshToken: string,
  ): Promise<{ accessToken: string }> {
    const payload = verifyRefreshToken(refreshToken);
    const accessToken = generateAccessToken({
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    });
    return { accessToken };
  }

  // ── isTokenBlacklisted ─────────────────────────────
  async isTokenBlacklisted(token: string): Promise<boolean> {
    const results = await queryDocuments<TokenBlacklist>('tokenBlacklist', [
      { field: 'token', operator: '==', value: token },
    ]);
    return results.length > 0;
  }

  // ── getProfile ─────────────────────────────────────
  async getProfile(userId: string): Promise<Omit<User, 'passwordHash'> | null> {
    const doc = await db.collection('users').doc(userId).get();
    if (!doc.exists) return null;
    const data = doc.data() as User;
    const { passwordHash: _ph, ...profile } = data;
    return { ...profile, id: doc.id };
  }

  // ── updateProfile ──────────────────────────────────
  async updateProfile(
    userId: string,
    updates: Partial<Pick<User, 'name' | 'settings'>>,
  ): Promise<void> {
    await db
      .collection('users')
      .doc(userId)
      .update({ ...updates, updatedAt: FieldValue.serverTimestamp() });
  }

  // ── updatePassword ─────────────────────────────────
  async updatePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const doc = await db.collection('users').doc(userId).get();
    if (!doc.exists) throw new Error('USER_NOT_FOUND');

    const user = doc.data() as User;
    const valid = await comparePassword(currentPassword, user.passwordHash);
    if (!valid) throw new Error('INVALID_CREDENTIALS');

    const passwordHash = await hashPassword(newPassword);
    await db
      .collection('users')
      .doc(userId)
      .update({ passwordHash, updatedAt: FieldValue.serverTimestamp() });
  }
}

export const authService = new AuthService();
