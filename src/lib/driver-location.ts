import type { LatLng } from '@/lib/geo';

function coordsFromLonLat(lon: number, lat: number): LatLng | null {
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null;
  if (lon >= 33 && lon <= 48 && lat >= 3 && lat <= 15) return { latitude: lat, longitude: lon };
  if (Math.abs(lon) <= 180 && Math.abs(lat) <= 90) return { latitude: lat, longitude: lon };
  return null;
}

/**
 * Parses driver `location` from the API (EWKT, WKT POINT, or GeoJSON Point).
 */
export function parseDriverLocationString(location: unknown): LatLng | null {
  if (location == null) return null;

  if (typeof location === 'object' && location !== null && 'coordinates' in location) {
    const coords = (location as { coordinates?: unknown }).coordinates;
    if (Array.isArray(coords) && coords.length >= 2) {
      const a = Number(coords[0]);
      const b = Number(coords[1]);
      return coordsFromLonLat(a, b);
    }
  }

  if (typeof location !== 'string') return null;

  const s = location.trim();
  const normalized = s.replace(/^SRID=\d+;\s*/i, '');
  const wkt = normalized.match(/POINT\s*\(\s*([-\d.]+)\s+([-\d.]+)\s*\)/i);
  if (wkt) {
    const a = parseFloat(wkt[1]);
    const b = parseFloat(wkt[2]);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    // PostGIS WKT: X = longitude, Y = latitude (Ethiopia: lon ~33–48, lat ~3–15)
    if (a >= 33 && a <= 48 && b >= 3 && b <= 15) {
      return { latitude: b, longitude: a };
    }
    if (b >= 33 && b <= 48 && a >= 3 && a <= 15) {
      return { latitude: a, longitude: b };
    }
    // Generic WKT: assume lon, lat
    if (Math.abs(a) <= 180 && Math.abs(b) <= 90) {
      return { latitude: b, longitude: a };
    }
  }

  const parts = normalized.split(/[,\s]+/).filter(Boolean);
  if (parts.length >= 2) {
    const x = parseFloat(parts[0]);
    const y = parseFloat(parts[1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    if (x >= 33 && x <= 48 && y >= 3 && y <= 15) return { latitude: y, longitude: x };
    if (y >= 33 && y <= 48 && x >= 3 && x <= 15) return { latitude: x, longitude: y };
  }

  return null;
}
