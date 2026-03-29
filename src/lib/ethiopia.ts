import type { LatLng } from '@/lib/geo';

/** Approximate bounding box — enough to gate search & map picks (not a legal border). */
export const ETHIOPIA_BOUNDS = {
  south: 3.4,
  north: 14.92,
  west: 32.65,
  east: 48.1,
} as const;

/** ISO 3166-1 alpha-2 for Nominatim `countrycodes`. */
export const ETHIOPIA_COUNTRY_CODE = 'et';

export function isInEthiopia(latitude: number, longitude: number): boolean {
  return (
    latitude >= ETHIOPIA_BOUNDS.south &&
    latitude <= ETHIOPIA_BOUNDS.north &&
    longitude >= ETHIOPIA_BOUNDS.west &&
    longitude <= ETHIOPIA_BOUNDS.east
  );
}

export function isLatLngInEthiopia(ll: LatLng): boolean {
  return isInEthiopia(ll.latitude, ll.longitude);
}
