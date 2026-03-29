import * as Location from 'expo-location';

export type LatLng = { latitude: number; longitude: number };

const FALLBACK: LatLng = { latitude: 9.032, longitude: 38.748 };

export async function ensureLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

export async function getCurrentLatLng(): Promise<LatLng | null> {
  const ok = await ensureLocationPermission();
  if (!ok) return null;
  try {
    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
    };
  } catch {
    return null;
  }
}

export function fallbackRegion(center: LatLng | null) {
  const c = center ?? FALLBACK;
  return {
    latitude: c.latitude,
    longitude: c.longitude,
    latitudeDelta: 0.06,
    longitudeDelta: 0.06,
  };
}

export async function reverseGeocodeLabel(latitude: number, longitude: number): Promise<string> {
  try {
    const [r] = await Location.reverseGeocodeAsync({ latitude, longitude });
    if (!r) return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
    const parts = [
      r.name,
      r.streetNumber,
      r.street,
      r.district,
      r.city,
      r.region,
      r.country,
    ].filter(Boolean) as string[];
    const s = [...new Set(parts)].join(', ');
    return s || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  } catch {
    return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  }
}
