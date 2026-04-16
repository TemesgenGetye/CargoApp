/** `GET|PATCH /api/users/profile/` */
export type UserProfile = {
  id: number;
  email: string;
  role: string;
  full_name: string;
  profile_image: string;
  address: string;
  city: string;
  country: string;
  location: string;
  latitude: string;
  longitude: string;
};

/** `PATCH|PUT /api/users/profile/` request body */
export type UserProfilePatchPayload = {
  full_name?: string;
  profile_image?: string;
  address?: string;
  city?: string;
  country?: string;
  latitude_input?: number;
  longitude_input?: number;
};
