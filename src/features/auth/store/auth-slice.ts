import {
  changePassword,
  confirmPasswordReset,
  getCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
  obtainTokenPair,
  refreshTokenPair,
  register as registerRequest,
  registerCustomer,
  requestPasswordReset,
  resendVerificationEmail,
  updateUserProfile,
  verifyRegistrationEmail,
  verifyToken,
} from '@/features/auth/api/auth-api';
import { ApiError } from '@/features/auth/api/client';
import type {
  AuthUser,
  CustomerRegisterPayload,
  PasswordChangePayload,
  PasswordResetConfirmPayload,
  PasswordResetPayload,
  RegistrationPayload,
  UserProfileUpdate,
} from '@/features/auth/api/types';
import {
  clearStoredTokens,
  loadStoredTokens,
  saveStoredTokens,
} from '@/features/auth/storage/auth-storage';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export type AuthState = {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  hydrated: boolean;
  status: 'idle' | 'loading';
  lastError: string | null;
};

/** Narrow `getState()` without importing the store (avoids circular imports). */
type AuthRootState = { auth: AuthState };

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  hydrated: false,
  status: 'idle',
  lastError: null,
};

async function persistTokens(access: string, refresh: string) {
  await saveStoredTokens({ access, refresh });
}

export const bootstrapAuth = createAsyncThunk('auth/bootstrap', async () => {
  const stored = await loadStoredTokens();
  if (!stored) {
    return { user: null as AuthUser | null, access: null as string | null, refresh: null as string | null };
  }

  const tryUser = async (access: string) => getCurrentUser(access);

  try {
    const user = await tryUser(stored.access);
    return { user, access: stored.access, refresh: stored.refresh };
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) {
      try {
        const next = await refreshTokenPair({ refresh: stored.refresh });
        const access = next.access;
        const refresh = next.refresh ?? stored.refresh;
        await persistTokens(access, refresh);
        const user = await tryUser(access);
        return { user, access, refresh };
      } catch {
        await clearStoredTokens();
        return { user: null, access: null, refresh: null };
      }
    }
    await clearStoredTokens();
    return { user: null, access: null, refresh: null };
  }
});

export const login = createAsyncThunk(
  'auth/login',
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const data = await loginRequest(payload);
      await persistTokens(data.access, data.refresh);
      return data;
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Sign in failed';
      return rejectWithValue(msg);
    }
  }
);

export const register = createAsyncThunk(
  'auth/register',
  async (payload: RegistrationPayload, { rejectWithValue }) => {
    try {
      const data = await registerRequest(payload);
      await persistTokens(data.access, data.refresh);
      return data;
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Registration failed';
      return rejectWithValue(msg);
    }
  }
);

export const registerCustomerAccount = createAsyncThunk(
  'auth/registerCustomer',
  async (payload: CustomerRegisterPayload, { rejectWithValue }) => {
    try {
      return await registerCustomer(payload);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Registration failed';
      return rejectWithValue(msg);
    }
  }
);

export const logout = createAsyncThunk('auth/logout', async (_, { getState }) => {
  const access = (getState() as AuthRootState).auth.accessToken;
  try {
    if (access) {
      await logoutRequest(access);
    }
  } catch {
    /* still clear local session */
  } finally {
    await clearStoredTokens();
  }
  return;
});

export const refreshAccessToken = createAsyncThunk(
  'auth/refresh',
  async (_, { getState, rejectWithValue }) => {
    const refresh = (getState() as AuthRootState).auth.refreshToken;
    if (!refresh) {
      return rejectWithValue('Not signed in');
    }
    try {
      const data = await refreshTokenPair({ refresh });
      const access = data.access;
      const nextRefresh = data.refresh ?? refresh;
      await persistTokens(access, nextRefresh);
      return { access, refresh: nextRefresh };
    } catch (e) {
      await clearStoredTokens();
      const msg = e instanceof ApiError ? e.message : 'Session expired';
      return rejectWithValue(msg);
    }
  }
);

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchUser',
  async (_, { getState, rejectWithValue }) => {
    const access = (getState() as AuthRootState).auth.accessToken;
    if (!access) return rejectWithValue('Not signed in');
    try {
      return await getCurrentUser(access);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Could not load profile';
      return rejectWithValue(msg);
    }
  }
);

export const patchUserProfile = createAsyncThunk(
  'auth/patchUser',
  async (payload: UserProfileUpdate, { getState, rejectWithValue }) => {
    const access = (getState() as AuthRootState).auth.accessToken;
    if (!access) return rejectWithValue('Not signed in');
    try {
      return await updateUserProfile(access, payload, 'PATCH');
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Update failed';
      return rejectWithValue(msg);
    }
  }
);

export const changePasswordThunk = createAsyncThunk(
  'auth/changePassword',
  async (payload: PasswordChangePayload, { getState, rejectWithValue }) => {
    const access = (getState() as AuthRootState).auth.accessToken;
    if (!access) return rejectWithValue('Not signed in');
    try {
      await changePassword(access, payload);
      return;
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Could not change password';
      return rejectWithValue(msg);
    }
  }
);

export const requestPasswordResetThunk = createAsyncThunk(
  'auth/passwordReset',
  async (payload: PasswordResetPayload, { rejectWithValue }) => {
    try {
      await requestPasswordReset(payload);
      return;
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Request failed';
      return rejectWithValue(msg);
    }
  }
);

export const confirmPasswordResetThunk = createAsyncThunk(
  'auth/passwordResetConfirm',
  async (payload: PasswordResetConfirmPayload, { rejectWithValue }) => {
    try {
      await confirmPasswordReset(payload);
      return;
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Could not reset password';
      return rejectWithValue(msg);
    }
  }
);

export const resendVerificationEmailThunk = createAsyncThunk(
  'auth/resendVerification',
  async (email: string, { rejectWithValue }) => {
    try {
      await resendVerificationEmail({ email });
      return;
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Request failed';
      return rejectWithValue(msg);
    }
  }
);

export const verifyEmailThunk = createAsyncThunk(
  'auth/verifyEmail',
  async (key: string, { rejectWithValue }) => {
    try {
      await verifyRegistrationEmail({ key });
      return;
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Verification failed';
      return rejectWithValue(msg);
    }
  }
);

export const obtainTokensThunk = createAsyncThunk(
  'auth/obtainTokens',
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const data = await obtainTokenPair(payload);
      const access = data.access;
      const refresh = data.refresh ?? '';
      if (!refresh) {
        return rejectWithValue('No refresh token in response');
      }
      await persistTokens(access, refresh);
      try {
        const user = await getCurrentUser(access);
        return { access, refresh, user };
      } catch {
        await clearStoredTokens();
        return rejectWithValue('Could not load profile');
      }
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Token request failed';
      return rejectWithValue(msg);
    }
  }
);

export const verifyAccessTokenThunk = createAsyncThunk(
  'auth/verifyToken',
  async (_, { getState, rejectWithValue }) => {
    const access = (getState() as AuthRootState).auth.accessToken;
    if (!access) return rejectWithValue('Not signed in');
    try {
      await verifyToken({ token: access });
      return;
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Invalid token';
      return rejectWithValue(msg);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.lastError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapAuth.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(bootstrapAuth.fulfilled, (state, action) => {
        state.hydrated = true;
        state.status = 'idle';
        state.user = action.payload.user;
        state.accessToken = action.payload.access;
        state.refreshToken = action.payload.refresh;
        state.lastError = null;
      })
      .addCase(bootstrapAuth.rejected, (state) => {
        state.hydrated = true;
        state.status = 'idle';
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
      })
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.lastError = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'idle';
        state.user = action.payload.user;
        state.accessToken = action.payload.access;
        state.refreshToken = action.payload.refresh;
        state.lastError = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'idle';
        state.lastError = (action.payload as string) ?? 'Sign in failed';
      })
      .addCase(register.pending, (state) => {
        state.status = 'loading';
        state.lastError = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.status = 'idle';
        state.user = action.payload.user;
        state.accessToken = action.payload.access;
        state.refreshToken = action.payload.refresh;
        state.lastError = null;
      })
      .addCase(register.rejected, (state, action) => {
        state.status = 'idle';
        state.lastError = (action.payload as string) ?? 'Registration failed';
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.status = 'idle';
        state.lastError = null;
      })
      .addCase(refreshAccessToken.fulfilled, (state, action) => {
        state.accessToken = action.payload.access;
        state.refreshToken = action.payload.refresh;
      })
      .addCase(refreshAccessToken.rejected, (state) => {
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(patchUserProfile.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(obtainTokensThunk.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.accessToken = action.payload.access;
        state.refreshToken = action.payload.refresh;
        state.lastError = null;
      })
      .addCase(obtainTokensThunk.rejected, (state, action) => {
        state.lastError = (action.payload as string) ?? 'Failed';
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export const authReducer = authSlice.reducer;

export const selectIsAuthenticated = (s: { auth: AuthState }) =>
  Boolean(s.auth.accessToken && s.auth.user);
