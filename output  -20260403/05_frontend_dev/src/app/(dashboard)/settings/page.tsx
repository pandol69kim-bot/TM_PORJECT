'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { setUser } from '@/store/slices/authSlice';
import { authAPI } from '@/lib/api/auth';

// ── 스키마 ────────────────────────────────────────────

const profileSchema = z.object({
  name: z.string().min(1, '이름을 입력해주세요.').max(50, '이름은 50자 이하여야 합니다.'),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, '현재 비밀번호를 입력해주세요.'),
    newPassword: z.string().min(8, '새 비밀번호는 8자 이상이어야 합니다.'),
    confirmPassword: z.string().min(1, '비밀번호 확인을 입력해주세요.'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: '새 비밀번호가 일치하지 않습니다.',
    path: ['confirmPassword'],
  });

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

// ── 헬퍼 ─────────────────────────────────────────────

const extractMessage = (e: unknown, fallback: string): string => {
  if (axios.isAxiosError(e)) {
    const code = e.response?.data?.error as string | undefined;
    const map: Record<string, string> = {
      INVALID_CREDENTIALS: '현재 비밀번호가 올바르지 않습니다.',
      MISSING_FIELDS: '필수 항목을 모두 입력해주세요.',
      UPDATE_PROFILE_FAILED: '프로필 업데이트에 실패했습니다.',
      UPDATE_PASSWORD_FAILED: '비밀번호 변경에 실패했습니다.',
    };
    if (code && map[code]) return map[code];
  }
  return e instanceof Error ? e.message : fallback;
};

// ── 컴포넌트 ──────────────────────────────────────────

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // 프로필 폼
  const {
    register: regProfile,
    handleSubmit: submitProfile,
    formState: { errors: profileErrors, isSubmitting: profileSubmitting },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '' },
  });

  // 비밀번호 폼
  const {
    register: regPw,
    handleSubmit: submitPw,
    reset: resetPw,
    formState: { errors: pwErrors, isSubmitting: pwSubmitting },
  } = useForm<PasswordFormData>({ resolver: zodResolver(passwordSchema) });

  // 프로필 제출
  const onProfileSubmit = async (data: ProfileFormData) => {
    setProfileSuccess(false);
    setProfileError('');
    try {
      await authAPI.updateProfile({ name: data.name });
      if (user) dispatch(setUser({ ...user, name: data.name }));
      setProfileSuccess(true);
    } catch (e) {
      setProfileError(extractMessage(e, '프로필 업데이트에 실패했습니다.'));
    }
  };

  // 비밀번호 제출
  const onPasswordSubmit = async (data: PasswordFormData) => {
    setPasswordSuccess(false);
    setPasswordError('');
    try {
      await authAPI.updatePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      resetPw();
      setPasswordSuccess(true);
    } catch (e) {
      setPasswordError(extractMessage(e, '비밀번호 변경에 실패했습니다.'));
    }
  };

  return (
    <div className="max-w-2xl space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">설정</h1>

      {/* ── 프로필 섹션 ─────────────────────────────── */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-1">프로필</h2>
        <p className="text-sm text-gray-500 mb-6">이름을 변경합니다.</p>

        {profileSuccess && (
          <div role="status" className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md text-sm text-green-700">
            프로필이 업데이트되었습니다.
          </div>
        )}
        {profileError && (
          <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-600">
            {profileError}
          </div>
        )}

        <form onSubmit={submitProfile(onProfileSubmit)} noValidate className="space-y-4">
          {/* 이메일 (읽기 전용) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">이메일</label>
            <input
              type="email"
              value={user?.email ?? ''}
              disabled
              className="w-full h-11 px-3 border border-gray-200 rounded-md text-sm bg-gray-50 text-gray-400 cursor-not-allowed"
            />
          </div>

          {/* 이름 */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              이름
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              aria-describedby={profileErrors.name ? 'name-error' : undefined}
              aria-invalid={!!profileErrors.name}
              {...regProfile('name')}
              className={`w-full h-11 px-3 border rounded-md text-sm bg-white placeholder:text-gray-400
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors
                ${profileErrors.name ? 'border-red-500 bg-red-50' : 'border-gray-200'}`}
            />
            {profileErrors.name && (
              <p id="name-error" role="alert" className="mt-1 text-xs text-red-600">
                {profileErrors.name.message}
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={profileSubmitting}
              aria-busy={profileSubmitting}
              className="h-11 px-6 bg-blue-600 text-white text-sm font-semibold rounded-md
                hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                disabled:bg-blue-400 disabled:cursor-not-allowed transition-all"
            >
              {profileSubmitting ? '저장 중...' : '저장'}
            </button>
          </div>
        </form>
      </section>

      {/* ── 비밀번호 변경 섹션 ───────────────────────── */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-1">비밀번호 변경</h2>
        <p className="text-sm text-gray-500 mb-6">현재 비밀번호를 확인 후 새 비밀번호로 변경합니다.</p>

        {passwordSuccess && (
          <div role="status" className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md text-sm text-green-700">
            비밀번호가 변경되었습니다.
          </div>
        )}
        {passwordError && (
          <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-600">
            {passwordError}
          </div>
        )}

        <form onSubmit={submitPw(onPasswordSubmit)} noValidate className="space-y-4">
          {/* 현재 비밀번호 */}
          <div>
            <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-1">
              현재 비밀번호
            </label>
            <input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              aria-describedby={pwErrors.currentPassword ? 'cur-pw-error' : undefined}
              aria-invalid={!!pwErrors.currentPassword}
              {...regPw('currentPassword')}
              className={`w-full h-11 px-3 border rounded-md text-sm bg-white placeholder:text-gray-400
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors
                ${pwErrors.currentPassword ? 'border-red-500 bg-red-50' : 'border-gray-200'}`}
            />
            {pwErrors.currentPassword && (
              <p id="cur-pw-error" role="alert" className="mt-1 text-xs text-red-600">
                {pwErrors.currentPassword.message}
              </p>
            )}
          </div>

          {/* 새 비밀번호 */}
          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
              새 비밀번호
            </label>
            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              aria-describedby={pwErrors.newPassword ? 'new-pw-error' : undefined}
              aria-invalid={!!pwErrors.newPassword}
              placeholder="8자 이상"
              {...regPw('newPassword')}
              className={`w-full h-11 px-3 border rounded-md text-sm bg-white placeholder:text-gray-400
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors
                ${pwErrors.newPassword ? 'border-red-500 bg-red-50' : 'border-gray-200'}`}
            />
            {pwErrors.newPassword && (
              <p id="new-pw-error" role="alert" className="mt-1 text-xs text-red-600">
                {pwErrors.newPassword.message}
              </p>
            )}
          </div>

          {/* 비밀번호 확인 */}
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
              새 비밀번호 확인
            </label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              aria-describedby={pwErrors.confirmPassword ? 'confirm-pw-error' : undefined}
              aria-invalid={!!pwErrors.confirmPassword}
              {...regPw('confirmPassword')}
              className={`w-full h-11 px-3 border rounded-md text-sm bg-white placeholder:text-gray-400
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors
                ${pwErrors.confirmPassword ? 'border-red-500 bg-red-50' : 'border-gray-200'}`}
            />
            {pwErrors.confirmPassword && (
              <p id="confirm-pw-error" role="alert" className="mt-1 text-xs text-red-600">
                {pwErrors.confirmPassword.message}
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={pwSubmitting}
              aria-busy={pwSubmitting}
              className="h-11 px-6 bg-blue-600 text-white text-sm font-semibold rounded-md
                hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                disabled:bg-blue-400 disabled:cursor-not-allowed transition-all"
            >
              {pwSubmitting ? '변경 중...' : '비밀번호 변경'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
