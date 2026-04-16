import type { LatLng } from '@/lib/geo';

export type PlaceSuggestion = {
  id: string;
  label: string;
  /** Set for OSM Nominatim results. */
  latLng?: LatLng;
  /** Set for Google Places — coordinates loaded when the user selects the row. */
  googlePlaceId?: string;
};
