import {
  bootstrapAuth,
  changePasswordThunk,
  clearAuthError,
  confirmPasswordResetThunk,
  fetchCurrentUser,
  login,
  logout,
  obtainTokensThunk,
  patchUserProfile,
  refreshAccessToken,
  register,
  registerCustomerAccount,
  requestPasswordResetThunk,
  resendVerificationEmailThunk,
  verifyAccessTokenThunk,
  verifyEmailThunk,
  selectIsAuthenticated,
} from '@/features/auth/store/auth-slice';
import type {
  CustomerRegisterPayload,
  PasswordChangePayload,
  PasswordResetConfirmPayload,
  RegistrationPayload,
  UserProfileUpdate,
} from '@/features/auth/api/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useCallback, useMemo } from 'react';

export function useAuth() {
  const dispatch = useAppDispatch();
  const auth = useAppSelector((s) => s.auth);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  return useMemo(
    () => ({
      ...auth,
      isAuthenticated,
      clearError: () => dispatch(clearAuthError()),
      bootstrap: () => dispatch(bootstrapAuth()),
      signIn: (email: string, password: string) => dispatch(login({ email, password })).unwrap(),
      signInWithTokens: (email: string, password: string) =>
        dispatch(obtainTokensThunk({ email, password })).unwrap(),
      signUp: (payload: RegistrationPayload) => dispatch(register(payload)).unwrap(),
      signUpCustomer: (payload: CustomerRegisterPayload) =>
        dispatch(registerCustomerAccount(payload)).unwrap(),
      signOut: () => dispatch(logout()).unwrap(),
      refreshSession: () => dispatch(refreshAccessToken()).unwrap(),
      loadUser: () => dispatch(fetchCurrentUser()).unwrap(),
      updateProfile: (patch: UserProfileUpdate) => dispatch(patchUserProfile(patch)).unwrap(),
      changePassword: (payload: PasswordChangePayload) =>
        dispatch(changePasswordThunk(payload)).unwrap(),
      requestPasswordReset: (email: string) =>
        dispatch(requestPasswordResetThunk({ email })).unwrap(),
      confirmPasswordReset: (payload: PasswordResetConfirmPayload) =>
        dispatch(confirmPasswordResetThunk(payload)).unwrap(),
      resendVerificationEmail: (email: string) =>
        dispatch(resendVerificationEmailThunk(email)).unwrap(),
      verifyEmailKey: (key: string) => dispatch(verifyEmailThunk(key)).unwrap(),
      verifyCurrentToken: () => dispatch(verifyAccessTokenThunk()).unwrap(),
    }),
    [auth, dispatch, isAuthenticated]
  );
}

export function useBootstrapAuth() {
  const dispatch = useAppDispatch();
  return useCallback(() => dispatch(bootstrapAuth()), [dispatch]);
}
