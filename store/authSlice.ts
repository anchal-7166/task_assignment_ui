import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { User, LoginPayload, RegisterPayload } from '@/src/types';
import apiClient, { tokenService } from '@/lib/apiClient';
import { AxiosError } from 'axios';

export const extractError = (error: unknown): string => {
  if (error instanceof AxiosError) {
    const data = error.response?.data;
    if (data?.message) return data.message;
    if (data?.errors) {
      const first = Object.values(data.errors as Record<string, string[]>)[0];
      if (first?.[0]) return first[0];
    }
    if (error.message === 'Network Error') return 'Cannot connect to server.';
  }
  if (error instanceof Error) return error.message;
  return 'Something went wrong';
};

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  error: null,
};

export const initializeAuth = createAsyncThunk(
  'auth/initialize',
  async () => {
    const token = tokenService.getAccessToken();
    const cached = tokenService.getCachedUser();
    if (!token || !cached) return null;
    try {
      const { data } = await apiClient.get('/auth/me');
      const user = data.data.user;
      tokenService.saveUser(user);
      return user;
    } catch {
      tokenService.clearTokens();
      return null;
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (payload: LoginPayload, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.post('/auth/login', payload);
      const { user, accessToken, refreshToken } = data.data;
      tokenService.setTokens(accessToken, refreshToken);
      tokenService.saveUser(user);
      return user as User;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload: RegisterPayload, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.post('/auth/register', payload);
      const { user, accessToken, refreshToken } = data.data;
      tokenService.setTokens(accessToken, refreshToken);
      tokenService.saveUser(user);
      return user as User;
    } catch (error) {
      return rejectWithValue(extractError(error));
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async () => {
    const refreshToken = tokenService.getRefreshToken();
    if (refreshToken) {
      try { await apiClient.post('/auth/logout', { refreshToken }); } catch { /* ignore */ }
    }
    tokenService.clearTokens();
  }
);


const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    // initialize
    builder
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.isInitialized = true;
        state.user = action.payload;
        state.isAuthenticated = !!action.payload;
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.isInitialized = true;
      });

    // login
    builder
      .addCase(loginUser.pending,    (state) => { state.isLoading = true;  state.error = null; })
      .addCase(loginUser.fulfilled,  (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected,   (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // register
    builder
      .addCase(registerUser.pending,   (state) => { state.isLoading = true;  state.error = null; })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected,  (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // logout
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
    });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
