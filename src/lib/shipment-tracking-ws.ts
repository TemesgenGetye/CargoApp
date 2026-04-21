import { getApiBaseUrl } from '@/lib/api-config';
import { parseDriverLocationString } from '@/lib/driver-location';
import type { LatLng } from '@/lib/geo';

export type TrackedDriverPosition = LatLng & {
  heading?: number;
};

/**
 * Real-time shipment WebSocket (see API docs: `/api/docs/websocket/`).
 * Path is on the API host origin, not under `/api/...`.
 */
export function getShipmentTrackingWebSocketUrl(shipmentId: number, accessToken: string): string {
  const base = getApiBaseUrl();
  if (!base) {
    throw new Error('Configure EXPO_PUBLIC_API_BASE_URL');
  }
  let origin: string;
  try {
    const u = new URL(base);
    origin = `${u.protocol === 'https:' ? 'wss:' : 'ws:'}//${u.host}`;
  } catch {
    throw new Error('Invalid API base URL');
  }
  const q = new URLSearchParams({ token: accessToken });
  return `${origin}/ws/shipment/${shipmentId}/?${q.toString()}`;
}

function num(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const n = parseFloat(v.replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/** Best-effort parse for broadcast location JSON from the shipment tracking socket. */
export function parseShipmentTrackingPayload(raw: unknown): TrackedDriverPosition | null {
  if (raw == null) return null;

  if (typeof raw === 'string') {
    const t = raw.trim();
    if (!t) return null;
    try {
      return parseShipmentTrackingPayload(JSON.parse(t) as unknown);
    } catch {
      const fromStr = parseDriverLocationString(t);
      return fromStr ? { latitude: fromStr.latitude, longitude: fromStr.longitude } : null;
    }
  }

  if (typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;

  const tryDirect = (): TrackedDriverPosition | null => {
    const lat = num(o.latitude) ?? num(o.lat);
    const lng = num(o.longitude) ?? num(o.lng) ?? num(o.lon);
    if (lat != null && lng != null) {
      const heading = num(o.heading) ?? num(o.course) ?? undefined;
      return {
        latitude: lat,
        longitude: lng,
        ...(heading != null ? { heading } : {}),
      };
    }
    if (typeof o.location === 'string') {
      return parseShipmentTrackingPayload(o.location);
    }
    return null;
  };

  const direct = tryDirect();
  if (direct) return direct;

  const nested = o.data ?? o.payload ?? o.message ?? o.body;
  if (nested != null && nested !== o) {
    return parseShipmentTrackingPayload(nested);
  }

  return null;
}

/** JSON the driver client sends when posting GPS (driver role only). */
export function driverLocationToSocketPayload(coords: {
  latitude: number;
  longitude: number;
  heading?: number;
  speed?: number;
}): string {
  return JSON.stringify({
    latitude: coords.latitude,
    longitude: coords.longitude,
    ...(coords.heading != null ? { heading: coords.heading } : {}),
    ...(coords.speed != null ? { speed: coords.speed } : {}),
  });
}
