import { ApiError, apiRequest } from '@/features/auth/api/client';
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

/** Cancel a pending shipment — tries POST action, then PATCH status if not found. */
export async function cancelShipment(accessToken: string, shipmentId: number): Promise<Shipment> {
  try {
    return await apiRequest<Shipment>(`/api/shipments/${shipmentId}/cancel/`, {
      method: 'POST',
      accessToken,
    });
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) {
      console.log('shipmentId',shipmentId);
      return apiRequest<Shipment>(`/api/shipments/${shipmentId}/`, {
        method: 'PATCH',
        accessToken,
        body: { status: 'cancelled' },
      });
    }
    throw e;
  }
}
