import Constants from 'expo-constants';

import { searchGooglePlacesAutocomplete } from '@/lib/google-places';
import { searchNominatim } from '@/lib/nominatim';
import type { PlaceSuggestion } from '@/lib/place-suggestion';

export type { PlaceSuggestion } from '@/lib/place-suggestion';

export function getGoogleMapsApiKey(): string | undefined {
  const extra = Constants.expoConfig?.extra as { googleMapsApiKey?: string } | undefined;
  const k = extra?.googleMapsApiKey ?? process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
  return typeof k === 'string' && k.length > 0 ? k : undefined;
}

/** Destination search: Google Places when configured, otherwise OSM Nominatim. */
export async function searchDestinationPlaces(
  query: string,
  signal?: AbortSignal
): Promise<PlaceSuggestion[]> {
  const key = getGoogleMapsApiKey();
  if (key) {
    return searchGooglePlacesAutocomplete(query, key, signal);
  }
  return searchNominatim(query);
}
