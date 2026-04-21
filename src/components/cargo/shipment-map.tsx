import { Platform } from 'react-native';

import { ShipmentMapGoogle } from '@/components/cargo/shipment-map-google';
import { ShipmentMapLeaflet } from '@/components/cargo/shipment-map-leaflet';
import type { LatLng } from '@/lib/geo';

export type ShipmentMapProps = {
  userLocation: LatLng | null;
  pickup: LatLng | null;
  destination: LatLng | null;
  accessToken?: string | null;
  trackedDriver?: { latitude: number; longitude: number; heading?: number } | null;
  onMapPress: () => void;
  onMapLongPress: (coord: LatLng) => void;
  findingDriverMode?: boolean;
};

export function ShipmentMap(props: ShipmentMapProps) {
  if (Platform.OS === 'web') {
    return <ShipmentMapLeaflet {...props} />;
  }
  return <ShipmentMapGoogle {...props} />;
}
