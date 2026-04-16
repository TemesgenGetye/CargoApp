import { apiRequest } from '@/features/auth/api/client';
import type { UserProfile, UserProfilePatchPayload } from '@/features/user/api/types';

export async function fetchUserProfile(accessToken: string): Promise<UserProfile> {
  return apiRequest<UserProfile>('/api/users/profile/', {
    method: 'GET',
    accessToken,
  });
}

export async function updateUserProfileDetails(
  accessToken: string,
  payload: UserProfilePatchPayload,
  method: 'PUT' | 'PATCH' = 'PATCH'
): Promise<UserProfile> {
  return apiRequest<UserProfile>('/api/users/profile/', {
    method,
    accessToken,
    body: payload,
  });
}

/** Multipart file part for Django `ImageField` / `profile_image`. */
export type ProfileImageUpload = { uri: string; mimeType: string; fileName?: string };

export type UserProfileMultipartFields = {
  full_name: string;
  address: string;
  city: string;
  country: string;
  latitude_input: number;
  longitude_input: number;
};

/** PATCH profile with `multipart/form-data` when sending a new image file. */
export async function updateUserProfileMultipart(
  accessToken: string,
  fields: UserProfileMultipartFields,
  profileImage: ProfileImageUpload
): Promise<UserProfile> {
  const form = new FormData();
  form.append('full_name', fields.full_name);
  form.append('address', fields.address);
  form.append('city', fields.city);
  form.append('country', fields.country);
  form.append('latitude_input', String(fields.latitude_input));
  form.append('longitude_input', String(fields.longitude_input));
  const name = profileImage.fileName ?? 'profile.jpg';
  // React Native FormData expects { uri, name, type }, not a web Blob.
  form.append('profile_image', { uri: profileImage.uri, name, type: profileImage.mimeType } as any);
  return apiRequest<UserProfile>('/api/users/profile/', {
    method: 'PATCH',
    accessToken,
    body: form,
  });
}

/** PATCH only `profile_image` as a file (e.g. quick avatar on Profile tab). */
export async function patchProfileImageFile(
  accessToken: string,
  file: ProfileImageUpload
): Promise<UserProfile> {
  const form = new FormData();
  const name = file.fileName ?? 'profile.jpg';
  form.append('profile_image', { uri: file.uri, name, type: file.mimeType } as any);
  return apiRequest<UserProfile>('/api/users/profile/', {
    method: 'PATCH',
    accessToken,
    body: form,
  });
}
