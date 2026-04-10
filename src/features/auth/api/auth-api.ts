import { apiRequest } from '@/features/auth/api/client';
import type {
  AuthUser,
  CustomerRegisterPayload,
  DetailResponse,
  LoginPayload,
  LoginSuccess,
  MessageResponse,
  PasswordChangePayload,
  PasswordResetConfirmPayload,
  PasswordResetPayload,
  RegistrationPayload,
  ResendEmailPayload,
  TokenObtainPayload,
  TokenRefreshPayload,
  TokenRefreshResponse,
  TokenVerifyPayload,
  UserProfileUpdate,
  VerifyEmailPayload,
} from '@/features/auth/api/types';

export async function login(args: LoginPayload): Promise<LoginSuccess> {
  return apiRequest<LoginSuccess>('/api/auth/login/', {
    method: 'POST',
    body: args,
  });
}

export async function logout(accessToken: string): Promise<DetailResponse> {
  return apiRequest<DetailResponse>('/api/auth/logout/', {
    method: 'POST',
    accessToken,
    body: {},
  });
}

export async function changePassword(
  accessToken: string,
  payload: PasswordChangePayload
): Promise<DetailResponse> {
  return apiRequest<DetailResponse>('/api/auth/password/change/', {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

export async function requestPasswordReset(payload: PasswordResetPayload): Promise<DetailResponse> {
  return apiRequest<DetailResponse>('/api/auth/password/reset/', {
    method: 'POST',
    body: payload,
  });
}

export async function confirmPasswordReset(
  payload: PasswordResetConfirmPayload
): Promise<DetailResponse> {
  return apiRequest<DetailResponse>('/api/auth/password/reset/confirm/', {
    method: 'POST',
    body: payload,
  });
}

export async function register(args: RegistrationPayload): Promise<LoginSuccess> {
  return apiRequest<LoginSuccess>('/api/auth/registration/', {
    method: 'POST',
    body: args,
  });
}

export async function resendVerificationEmail(
  payload: ResendEmailPayload
): Promise<DetailResponse> {
  return apiRequest<DetailResponse>('/api/auth/registration/resend-email/', {
    method: 'POST',
    body: payload,
  });
}

export async function verifyRegistrationEmail(
  payload: VerifyEmailPayload
): Promise<DetailResponse> {
  return apiRequest<DetailResponse>('/api/auth/registration/verify-email/', {
    method: 'POST',
    body: payload,
  });
}

export async function obtainTokenPair(payload: TokenObtainPayload): Promise<TokenRefreshResponse> {
  return apiRequest<TokenRefreshResponse>('/api/auth/token/', {
    method: 'POST',
    body: payload,
  });
}

export async function refreshTokenPair(
  payload: TokenRefreshPayload
): Promise<TokenRefreshResponse> {
  return apiRequest<TokenRefreshResponse>('/api/auth/token/refresh/', {
    method: 'POST',
    body: payload,
  });
}

export async function verifyToken(payload: TokenVerifyPayload): Promise<Record<string, never>> {
  return apiRequest<Record<string, never>>('/api/auth/token/verify/', {
    method: 'POST',
    body: payload,
  });
}

export async function getCurrentUser(accessToken: string): Promise<AuthUser> {
  return apiRequest<AuthUser>('/api/auth/user/', {
    method: 'GET',
    accessToken,
  });
}

export async function updateUserProfile(
  accessToken: string,
  payload: UserProfileUpdate,
  method: 'PUT' | 'PATCH' = 'PATCH'
): Promise<AuthUser> {
  return apiRequest<AuthUser>('/api/auth/user/', {
    method,
    accessToken,
    body: payload,
  });
}

export async function registerCustomer(
  payload: CustomerRegisterPayload
): Promise<MessageResponse> {
  return apiRequest<MessageResponse>('/api/users/register/customer/', {
    method: 'POST',
    body: payload,
  });
}
