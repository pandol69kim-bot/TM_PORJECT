import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import { authAPI } from '@/lib/api/auth';
import type { User } from '@/types';

// Axios 에러에서 사용자 친화적 메시지 추출
const extractErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const code = error.response?.data?.error as string | undefined;
    const messages: Record<string, string> = {
      EMAIL_ALREADY_EXISTS: '이미 사용 중인 이메일입니다.',
      INVALID_CREDENTIALS: '이메일 또는 비밀번호가 올바르지 않습니다.',
      MISSING_FIELDS: '필수 항목을 모두 입력해주세요.',
    };
    if (code && messages[code]) return messages[code];
    if (error.response?.data?.message) return error.response.data.message as string;
  }
  return error instanceof Error ? error.message : fallback;
};

// localStorage + 쿠키에 토큰 저장 (미들웨어는 쿠키 사용)
const saveTokens = (accessToken: string, refreshToken: string) => {
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
  document.cookie = `accessToken=${accessToken}; path=/; SameSite=Lax`;
};

// 토큰 전체 삭제
const clearTokens = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
};

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

export const login = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const { accessToken, refreshToken } = await authAPI.login(credentials);
      saveTokens(accessToken, refreshToken);
      // 토큰 저장 후 프로필 조회 (백엔드가 user 객체를 반환하지 않으므로)
      const user = await authAPI.me();
      return user;
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, '로그인에 실패했습니다.'));
    }
  },
);

export const signup = createAsyncThunk(
  'auth/signup',
  async (
    data: { email: string; password: string; name: string },
    { rejectWithValue },
  ) => {
    try {
      const { accessToken, refreshToken } = await authAPI.signup(data);
      saveTokens(accessToken, refreshToken);
      const user = await authAPI.me();
      return user;
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, '회원가입에 실패했습니다.'));
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
      clearTokens();
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.loading = false;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(signup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signup.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.loading = false;
      })
      .addCase(signup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { logout, setUser, clearError } = authSlice.actions;
export default authSlice.reducer;
