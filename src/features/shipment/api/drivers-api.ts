import { apiRequest } from '@/features/auth/api/client';
import type { NearbyDriverLocation } from '@/features/shipment/api/types';

export async function listNearbyDrivers(
  accessToken: string | null,
  lat: number,
  lng: number
): Promise<NearbyDriverLocation[]> {
  const qs = new URLSearchParams({ lat: String(lat), lng: String(lng) });
  return apiRequest<NearbyDriverLocation[]>(`/api/drivers/nearby/?${qs}`, {
    method: 'GET',
    ...(accessToken ? { accessToken } : {}),
  });
}
