import type { LatLng } from '@/lib/geo';

/**
 * Parses driver `location` from the API (often WKT POINT(lon lat) in WGS84).
 */
export function parseDriverLocationString(location: string): LatLng | null {
  const s = location.trim();
  const wkt = s.match(/POINT\s*\(\s*([-\d.]+)\s+([-\d.]+)\s*\)/i);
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

  const parts = s.split(/[,\s]+/).filter(Boolean);
  if (parts.length >= 2) {
    const x = parseFloat(parts[0]);
    const y = parseFloat(parts[1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    if (x >= 33 && x <= 48 && y >= 3 && y <= 15) return { latitude: y, longitude: x };
    if (y >= 33 && y <= 48 && x >= 3 && x <= 15) return { latitude: x, longitude: y };
  }

  return null;
}
