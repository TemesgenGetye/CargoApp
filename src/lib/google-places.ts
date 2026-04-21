import type { LatLng } from '@/lib/geo';
import type { PlaceSuggestion } from '@/lib/place-suggestion';

const AUTOCOMPLETE =
  'https://maps.googleapis.com/maps/api/place/autocomplete/json';
const DETAILS = 'https://maps.googleapis.com/maps/api/place/details/json';

export type GoogleAutocompleteOptions = {
  bias?: LatLng;
  radiusMeters?: number;
};

export async function searchGooglePlacesAutocomplete(
  query: string,
  apiKey: string,
  signal?: AbortSignal,
  options?: GoogleAutocompleteOptions
): Promise<PlaceSuggestion[]> {
  const input = query.trim();
  if (input.length < 2) return [];

  const params = new URLSearchParams({
    input,
    key: apiKey,
    components: 'country:et',
    language: 'en',
  });

  const bias = options?.bias;
  if (bias) {
    params.set('location', `${bias.latitude},${bias.longitude}`);
    params.set('radius', String(options?.radiusMeters ?? 80_000));
  }

  const res = await fetch(`${AUTOCOMPLETE}?${params}`, { signal });
  if (!res.ok) return [];

  const data = (await res.json()) as {
    status: string;
    predictions?: { place_id: string; description: string }[];
    error_message?: string;
  };

  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    return [];
  }

  const preds = data.predictions ?? [];
  return preds.slice(0, 10).map((p, i) => ({
    id: `g:${p.place_id}:${i}`,
    label: p.description,
    googlePlaceId: p.place_id,
  }));
}

export async function resolveGooglePlaceDetails(
  placeId: string,
  apiKey: string,
  signal?: AbortSignal
): Promise<{ label: string; latLng: LatLng }> {
  const params = new URLSearchParams({
    place_id: placeId,
    key: apiKey,
    fields: 'geometry,formatted_address',
  });

  const res = await fetch(`${DETAILS}?${params}`, { signal });
  if (!res.ok) {
    throw new Error('Could not load place');
  }

  const data = (await res.json()) as {
    status: string;
    result?: {
      formatted_address?: string;
      geometry?: { location: { lat: number; lng: number } };
    };
  };

  if (data.status !== 'OK' || !data.result?.geometry?.location) {
    throw new Error('Place not found');
  }

  const loc = data.result.geometry.location;
  return {
    label: data.result.formatted_address ?? placeId,
    latLng: { latitude: loc.lat, longitude: loc.lng },
  };
}
