import { Platform } from 'react-native';

import { ShipmentMapGoogle } from '@/components/cargo/shipment-map-google';
import { ShipmentMapLeaflet } from '@/components/cargo/shipment-map-leaflet';
import type { LatLng } from '@/lib/geo';

export type ShipmentMapProps = {
  userLocation: LatLng | null;
  pickup: LatLng | null;
  destination: LatLng | null;
  accessToken?: string | null;
  onMapPress: () => void;
  onMapLongPress: (coord: LatLng) => void;
  /** Pulse at user location + tighter camera (native Google map only). */
  findingDriverMode?: boolean;
};

export function ShipmentMap(props: ShipmentMapProps) {
  if (Platform.OS === 'web') {
    const { accessToken: _a, findingDriverMode: _f, ...rest } = props;
    return <ShipmentMapLeaflet {...rest} />;
  }
  return <ShipmentMapGoogle {...props} />;
}
