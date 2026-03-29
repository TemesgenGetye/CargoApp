import { ETHIOPIA_COUNTRY_CODE, isInEthiopia } from '@/lib/ethiopia';
import type { LatLng } from '@/lib/geo';

export type PlaceSuggestion = {
  id: string;
  label: string;
  latLng: LatLng;
};

/** Forward geocode / search via OSM Nominatim. Respect https://operations.osmfoundation.org/policies/nominatim/ (rate limit ~1 req/s). */
const USER_AGENT = 'CargoApp/1.0';

type SearchOptions = {
  /** Nominatim `countrycodes` (e.g. et = Ethiopia). Default Ethiopia only. */
  countryCodes?: string;
};

export async function searchNominatim(query: string, options?: SearchOptions): Promise<PlaceSuggestion[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const country = options?.countryCodes ?? ETHIOPIA_COUNTRY_CODE;

  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
    q
  )}&limit=12&addressdetails=0&countrycodes=${encodeURIComponent(country)}`;

  const res = await fetch(url, {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'application/json',
    },
  });

  if (!res.ok) return [];

  const data = (await res.json()) as {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
  }[];

  const rows = data
    .map((item) => ({
      id: String(item.place_id),
      label: item.display_name,
      latLng: {
        latitude: parseFloat(item.lat),
        longitude: parseFloat(item.lon),
      },
    }))
    .filter((row) => isInEthiopia(row.latLng.latitude, row.latLng.longitude));

  return rows.slice(0, 8);
}
