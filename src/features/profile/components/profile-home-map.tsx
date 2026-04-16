import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useEffect, useRef } from 'react';
import { Alert, Platform, Pressable, Text, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, type Region } from 'react-native-maps';

import { ensureLocationPermission } from '@/lib/geo';

const ADDIS: Region = {
  latitude: 9.032,
  longitude: 38.748,
  latitudeDelta: 0.06,
  longitudeDelta: 0.06,
};

type Props = {
  latitude: number;
  longitude: number;
  onCoordinateChange: (lat: number, lng: number) => void;
};

export function ProfileHomeMap({ latitude, longitude, onCoordinateChange }: Props) {
  const mapRef = useRef<MapView | null>(null);
  const lat = Number.isFinite(latitude) ? latitude : ADDIS.latitude;
  const lng = Number.isFinite(longitude) ? longitude : ADDIS.longitude;

  useEffect(() => {
    const t = setTimeout(() => {
      mapRef.current?.animateToRegion(
        {
          latitude: lat,
          longitude: lng,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        },
        400
      );
    }, 100);
    return () => clearTimeout(t);
  }, [lat, lng]);

  const useMyLocation = async () => {
    const ok = await ensureLocationPermission();
    if (!ok) {
      Alert.alert('Location', 'Allow location to drop your home pin where you are now.');
      return;
    }
    try {
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      onCoordinateChange(pos.coords.latitude, pos.coords.longitude);
    } catch {
      Alert.alert('Location', 'Could not read GPS.');
    }
  };

  if (Platform.OS === 'web') {
    return (
      <View className="overflow-hidden rounded-2xl border border-cargo-border bg-slate-50 px-4 py-6">
        <Ionicons name="map-outline" size={36} color="#94a3b8" style={{ alignSelf: 'center' }} />
        <Text className="mt-3 text-center text-sm font-semibold text-cargo-ink">Map on mobile</Text>
        <Text className="mt-2 text-center text-xs leading-5 text-cargo-muted">
          Open CargoApp on iOS or Android to place your home pin on the map. You can still save latitude and
          longitude from the API on web if your backend supports it.
        </Text>
        <Text className="mt-3 text-center text-[11px] text-cargo-muted">
          {lat.toFixed(5)}, {lng.toFixed(5)}
        </Text>
      </View>
    );
  }

  return (
    <View>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={{ height: 220, width: '100%', borderRadius: 16 }}
        initialRegion={{
          ...ADDIS,
          latitude: lat,
          longitude: lng,
        }}
        mapType="standard"
        showsUserLocation
        showsMyLocationButton={false}
        onPress={(e) => {
          const c = e.nativeEvent.coordinate;
          onCoordinateChange(c.latitude, c.longitude);
        }}>
        <Marker
          coordinate={{ latitude: lat, longitude: lng }}
          draggable
          title="Home base"
          description="Drag or tap the map to move"
          pinColor="#dc2626"
          onDragEnd={(e) => {
            const c = e.nativeEvent.coordinate;
            onCoordinateChange(c.latitude, c.longitude);
          }}
        />
      </MapView>
      <Pressable
        onPress={useMyLocation}
        className="mt-3 flex-row items-center justify-center self-center rounded-full bg-cargo-surface px-4 py-2.5 active:opacity-80">
        <Ionicons name="locate" size={18} color="#dc2626" />
        <Text className="ml-2 text-sm font-semibold text-cargo-ink">Use current location</Text>
      </Pressable>
    </View>
  );
}
