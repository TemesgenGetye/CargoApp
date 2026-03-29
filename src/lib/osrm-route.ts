import type { LatLng } from '@/lib/geo';

/** Public OSRM demo — suitable for development; host your own for production. */
const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving';

const USER_AGENT = 'CargoApp/1.0';

type OsrmResponse = {
  code: string;
  routes?: {
    geometry?: {
      type?: string;
      coordinates?: [number, number][];
    };
  }[];
};

/**
 * Shortest/fastest driving path along OSM roads between two points (not straight-line).
 * Returns ordered coordinates for drawing a polyline, or null if routing fails.
 */
export async function fetchDrivingRoute(
  from: LatLng,
  to: LatLng,
  signal?: AbortSignal
): Promise<LatLng[] | null> {
  if (
    Math.abs(from.latitude - to.latitude) < 1e-5 &&
    Math.abs(from.longitude - to.longitude) < 1e-5
  ) {
    return null;
  }

  const url = `${OSRM_BASE}/${from.longitude},${from.latitude};${to.longitude},${to.latitude}?overview=full&geometries=geojson&steps=false`;

  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
    signal,
  });

  if (!res.ok) return null;

  const data = (await res.json()) as OsrmResponse;
  if (data.code !== 'Ok') return null;

  const coords = data.routes?.[0]?.geometry?.coordinates;
  if (!Array.isArray(coords) || coords.length < 2) return null;

  return coords.map(([lon, lat]) => ({ latitude: lat, longitude: lon }));
}
