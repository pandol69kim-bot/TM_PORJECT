import apiClient from '@/lib/axios';
import type { User } from '@/types';

interface LoginCredentials {
  email: string;
  password: string;
}

interface SignupData {
  email: string;
  password: string;
  name: string;
}

// 백엔드 실제 응답 구조: { success, data: { accessToken, refreshToken, userId } }
interface BackendAuthResponse {
  success: boolean;
  data: {
    accessToken: string;
    refreshToken: string;
    userId: string;
  };
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export const authAPI = {
  login: async (credentials: LoginCredentials): Promise<AuthTokens> => {
    const response = await apiClient.post<BackendAuthResponse>('/auth/login', credentials);
    return response.data.data;
  },

  signup: async (data: SignupData): Promise<AuthTokens> => {
    const response = await apiClient.post<BackendAuthResponse>('/auth/signup', data);
    return response.data.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },

  refreshToken: async (refreshToken: string): Promise<{ accessToken: string }> => {
    const response = await apiClient.post<{ success: boolean; data: { accessToken: string } }>(
      '/auth/refresh',
      { refreshToken },
    );
    return response.data.data;
  },

  me: async (): Promise<User> => {
    const response = await apiClient.get<{ success: boolean; data: User }>('/auth/profile');
    return response.data.data;
  },

  updateProfile: async (data: { name: string }): Promise<void> => {
    await apiClient.put('/auth/profile', data);
  },

  updatePassword: async (data: { currentPassword: string; newPassword: string }): Promise<void> => {
    await apiClient.put('/auth/password', data);
  },
};
