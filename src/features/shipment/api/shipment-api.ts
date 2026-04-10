import { apiRequest } from '@/features/auth/api/client';
import type { CargoType, CreateShipmentPayload, Shipment } from '@/features/shipment/api/types';

export async function listCargoTypes(accessToken: string | null): Promise<CargoType[]> {
  return apiRequest<CargoType[]>('/api/cargo-types/', {
    method: 'GET',
    ...(accessToken ? { accessToken } : {}),
  });
}

export async function createShipment(
  accessToken: string,
  body: CreateShipmentPayload
): Promise<Shipment> {
  return apiRequest<Shipment>('/api/shipments/', {
    method: 'POST',
    accessToken,
    body,
  });
}

export async function listShipments(accessToken: string): Promise<Shipment[]> {
  return apiRequest<Shipment[]>('/api/shipments/', {
    method: 'GET',
    accessToken,
  });
}
