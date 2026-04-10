export type AuthUser = {
  pk: number;
  email: string;
  first_name: string;
  last_name: string;
  username?: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type AuthTokens = {
  access: string;
  refresh: string;
};

export type LoginSuccess = AuthTokens & {
  user: AuthUser;
};

export type DetailResponse = {
  detail: string;
};

export type MessageResponse = {
  message: string;
};

export type RegistrationPayload = {
  email: string;
  password1: string;
  password2: string;
  phone?: string;
  role?: string;
};

export type PasswordChangePayload = {
  new_password1: string;
  new_password2: string;
};

export type PasswordResetPayload = {
  email: string;
};

export type PasswordResetConfirmPayload = {
  uid: string;
  token: string;
  new_password1: string;
  new_password2: string;
};

export type ResendEmailPayload = {
  email: string;
};

export type VerifyEmailPayload = {
  key: string;
};

export type TokenObtainPayload = {
  email: string;
  password: string;
};

export type TokenRefreshPayload = {
  refresh: string;
};

export type TokenVerifyPayload = {
  token: string;
};

export type TokenRefreshResponse = {
  access: string;
  refresh?: string;
};

export type UserProfileUpdate = {
  username?: string;
  first_name?: string;
  last_name?: string;
};

export type CustomerRegisterPayload = {
  email: string;
  password1: string;
  password2: string;
  phone: string;
  full_name: string;
  address: string;
  city: string;
  country: string;
  latitude_input?: number;
  longitude_input?: number;
};
