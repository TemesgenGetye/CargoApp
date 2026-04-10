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

/**
 * Exact wire shape for customer registration (same fields as Postman / API docs — strings only).
 */
export function buildCustomerRegisterBody(
  payload: CustomerRegisterPayload
): Record<string, string> {
  const email = String(payload.email ?? '').trim();
  const phone = String(payload.phone ?? '').trim();
  const fullName = String(payload.full_name ?? '').trim();
  let address = String(payload.address ?? '').trim();
  let city = String(payload.city ?? '').trim();
  const country = String(payload.country ?? '').trim();

  if (!address) address = 'string';
  if (!city) city = 'string';

  return {
    email,
    password1: String(payload.password1 ?? ''),
    password2: String(payload.password2 ?? ''),
    phone,
    full_name: fullName,
    address,
    city,
    country: country || 'string',
  };
}

export async function registerCustomer(
  payload: CustomerRegisterPayload
): Promise<MessageResponse> {
  const body = buildCustomerRegisterBody(payload);
  return apiRequest<MessageResponse>('/api/users/register/customer/', {
    method: 'POST',
    body,
  });
}
