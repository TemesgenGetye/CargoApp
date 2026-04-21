import Constants from 'expo-constants';

import type { LatLng } from '@/lib/geo';
import { searchGooglePlacesAutocomplete } from '@/lib/google-places';
import { searchNominatim } from '@/lib/nominatim';
import type { PlaceSuggestion } from '@/lib/place-suggestion';

export type { PlaceSuggestion } from '@/lib/place-suggestion';

export type SearchPlacesOptions = {
  /** Passed to Google Autocomplete as location + radius bias. */
  bias?: LatLng | null;
};

export function getGoogleMapsApiKey(): string | undefined {
  const extra = Constants.expoConfig?.extra as { googleMapsApiKey?: string } | undefined;
  const k = extra?.googleMapsApiKey ?? process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
  return typeof k === 'string' && k.length > 0 ? k : undefined;
}

/** Place search: Google Places when `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` is set, else OSM Nominatim. */
export async function searchDestinationPlaces(
  query: string,
  signal?: AbortSignal,
  searchOptions?: SearchPlacesOptions
): Promise<PlaceSuggestion[]> {
  const key = getGoogleMapsApiKey();
  if (key) {
    const bias = searchOptions?.bias ?? undefined;
    return searchGooglePlacesAutocomplete(query, key, signal, {
      bias,
      radiusMeters: 80_000,
    });
  }
  return searchNominatim(query);
}
