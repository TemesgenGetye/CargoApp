import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE, type Region } from 'react-native-maps';

import { useNearbyDrivers } from '@/features/shipment/hooks/use-nearby-drivers';
import { parseDriverLocationString } from '@/lib/driver-location';
import type { LatLng } from '@/lib/geo';
import { fetchDrivingRoute } from '@/lib/osrm-route';

export type ShipmentMapGoogleProps = {
  userLocation: LatLng | null;
  pickup: LatLng | null;
  destination: LatLng | null;
  accessToken?: string | null;
  trackedDriver?: { latitude: number; longitude: number; heading?: number } | null;
  onMapPress: () => void;
  onMapLongPress: (coord: LatLng) => void;
  findingDriverMode?: boolean;
};

const FIT_PADDING = { top: 172, right: 48, bottom: 240, left: 48 };
const IDLE_DELTA = 0.05;
const FINDING_DELTA = 0.01;

/** Explicit size + non-font icon: MapView snapshots custom markers before Ionicons layout on Android. */
const driverMarkerStyles = StyleSheet.create({
  root: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubble: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  emoji: {
    fontSize: 18,
    lineHeight: 20,
  },
});

export function ShipmentMapGoogle({
  userLocation,
  pickup,
  destination,
  accessToken = null,
  trackedDriver = null,
  onMapPress,
  onMapLongPress,
  findingDriverMode = false,
}: ShipmentMapGoogleProps) {
  const mapRef = useRef<MapView | null>(null);
  const pulseA = useRef(new Animated.Value(0)).current;
  const pulseB = useRef(new Animated.Value(0)).current;
  const pickupRef = useRef(pickup);
  pickupRef.current = pickup;
  const destinationRef = useRef(destination);
  destinationRef.current = destination;

  const [routePath, setRoutePath] = useState<LatLng[] | null>(null);
  /** Poll whenever GPS is available; skipped when WebSocket supplies an assigned driver position. */
  const drivers = useNearbyDrivers(
    accessToken,
    userLocation,
    Boolean(userLocation) && !trackedDriver
  );
  const didIdleCenterRef = useRef(false);
  const lastRouteFitKeyRef = useRef<string>('');

  useEffect(() => {
    if (!pickup || !destination) {
      setRoutePath(null);
      return;
    }
    const ac = new AbortController();
    (async () => {
      const path = await fetchDrivingRoute(pickup, destination, ac.signal);
      if (!ac.signal.aborted) setRoutePath(path);
    })();
    return () => ac.abort();
  }, [pickup, destination]);

  useEffect(() => {
    if (!findingDriverMode) return;
    const loop = (v: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(v, {
            toValue: 1,
            duration: 1800,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(v, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );
    const a = loop(pulseA, 0);
    const b = loop(pulseB, 600);
    a.start();
    b.start();
    return () => {
      a.stop();
      b.stop();
      pulseA.setValue(0);
      pulseB.setValue(0);
    };
  }, [findingDriverMode, pulseA, pulseB]);

  useEffect(() => {
    if (!findingDriverMode || !userLocation) return;
    const u = userLocation;
    const t = setTimeout(() => {
      mapRef.current?.animateToRegion(
        {
          latitude: u.latitude,
          longitude: u.longitude,
          latitudeDelta: FINDING_DELTA,
          longitudeDelta: FINDING_DELTA,
        },
        650
      );
    }, 80);
    return () => clearTimeout(t);
  }, [findingDriverMode, userLocation]);

  const driverMarkers = useMemo(() => {
    if (trackedDriver) {
      return [
        {
          id: -1,
          coord: { latitude: trackedDriver.latitude, longitude: trackedDriver.longitude },
          heading: Number.isFinite(trackedDriver.heading) ? (trackedDriver.heading as number) : 0,
          live: true as const,
        },
      ];
    }
    return drivers
      .map((d) => {
        const coord = parseDriverLocationString(d.location);
        if (!coord) return null;
        return { id: d.id, coord, heading: d.heading, live: false as const };
      })
      .filter((x): x is NonNullable<typeof x> => x != null);
  }, [drivers, trackedDriver]);

  const initialRegion: Region = useMemo(() => {
    const c = userLocation ?? pickup ?? { latitude: 9.032, longitude: 38.748 };
    return {
      latitude: c.latitude,
      longitude: c.longitude,
      latitudeDelta: IDLE_DELTA,
      longitudeDelta: IDLE_DELTA,
    };
  }, [userLocation, pickup]);

  const routeCoords = useMemo(() => {
    if (!routePath || routePath.length < 2) return null;
    return routePath.map((p) => ({ latitude: p.latitude, longitude: p.longitude }));
  }, [routePath]);

  const samePickupAsUser =
    userLocation &&
    pickup &&
    Math.abs(userLocation.latitude - pickup.latitude) < 0.0002 &&
    Math.abs(userLocation.longitude - pickup.longitude) < 0.0002;

  useEffect(() => {
    if (destination) return;
    lastRouteFitKeyRef.current = '';
    didIdleCenterRef.current = false;
  }, [destination]);

  /** One-time “around you” framing — not on every GPS tick (that was moving the camera constantly). */
  useEffect(() => {
    if (findingDriverMode) return;
    if (destination || didIdleCenterRef.current) return;
    const p = pickupRef.current;
    if (!p) return;
    didIdleCenterRef.current = true;
    const raf = requestAnimationFrame(() => {
      mapRef.current?.animateToRegion(
        {
          latitude: p.latitude,
          longitude: p.longitude,
          latitudeDelta: IDLE_DELTA,
          longitudeDelta: IDLE_DELTA,
        },
        450
      );
    });
    return () => cancelAnimationFrame(raf);
  }, [destination, pickup, findingDriverMode]);

  /** Fit to route only when destination or path changes — not when GPS or nearby drivers update. */
  useEffect(() => {
    if (findingDriverMode) return;
    const dest = destinationRef.current;
    const pk = pickupRef.current;
    if (!dest || !pk) return;

    const routeKey =
      routeCoords && routeCoords.length >= 2
        ? `r:${routeCoords.length}:${routeCoords[0].latitude.toFixed(4)}`
        : 'line';
    const fitKey = `${dest.latitude.toFixed(5)},${dest.longitude.toFixed(5)}|${routeKey}`;
    if (fitKey === lastRouteFitKeyRef.current) return;
    lastRouteFitKeyRef.current = fitKey;

    const coords: { latitude: number; longitude: number }[] = [];
    if (routeCoords && routeCoords.length >= 2) {
      coords.push(...routeCoords);
    }
    coords.push(
      { latitude: pk.latitude, longitude: pk.longitude },
      { latitude: dest.latitude, longitude: dest.longitude }
    );

    const t = setTimeout(() => {
      mapRef.current?.fitToCoordinates(coords, { edgePadding: FIT_PADDING, animated: true });
    }, 320);
    return () => clearTimeout(t);
  }, [destination, routeCoords, findingDriverMode]);

  const fallbackLine =
    !routeCoords && pickup && destination
      ? [
          { latitude: pickup.latitude, longitude: pickup.longitude },
          { latitude: destination.latitude, longitude: destination.longitude },
        ]
      : null;

  const scaleA = pulseA.interpolate({ inputRange: [0, 1], outputRange: [0.65, 2.35] });
  const opacityA = pulseA.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0.5, 0.2, 0] });
  const scaleB = pulseB.interpolate({ inputRange: [0, 1], outputRange: [0.65, 2.35] });
  const opacityB = pulseB.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0.5, 0.2, 0] });

  return (
    <View className="flex-1">
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={{ flex: 1 }}
        initialRegion={initialRegion}
        onPress={() => onMapPress()}
        onLongPress={(e) => {
          const c = e.nativeEvent.coordinate;
          onMapLongPress({ latitude: c.latitude, longitude: c.longitude });
        }}
        showsUserLocation={false}
        showsMyLocationButton={false}
        mapType="standard"
        rotateEnabled
        pitchEnabled={false}>
        {userLocation ? (
          <Marker
            coordinate={{ latitude: userLocation.latitude, longitude: userLocation.longitude }}
            pinColor="#2563eb"
            title={findingDriverMode ? 'Your location · searching' : samePickupAsUser ? 'You · pickup' : 'You'}
          />
        ) : null}
        {findingDriverMode && userLocation ? (
          <>
            <Marker
              coordinate={{ latitude: userLocation.latitude, longitude: userLocation.longitude }}
              anchor={{ x: 0.5, y: 0.5 }}
              tracksViewChanges>
              <Animated.View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  borderWidth: 2,
                  borderColor: 'rgba(37,99,235,0.65)',
                  backgroundColor: 'rgba(59,130,246,0.12)',
                  transform: [{ scale: scaleA }],
                  opacity: opacityA,
                }}
              />
            </Marker>
            <Marker
              coordinate={{ latitude: userLocation.latitude, longitude: userLocation.longitude }}
              anchor={{ x: 0.5, y: 0.5 }}
              tracksViewChanges>
              <Animated.View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  borderWidth: 2,
                  borderColor: 'rgba(37,99,235,0.45)',
                  backgroundColor: 'rgba(59,130,246,0.06)',
                  transform: [{ scale: scaleB }],
                  opacity: opacityB,
                }}
              />
            </Marker>
          </>
        ) : null}
        {pickup && !samePickupAsUser ? (
          <Marker
            coordinate={{ latitude: pickup.latitude, longitude: pickup.longitude }}
            pinColor="#16a34a"
            title="Pickup"
          />
        ) : null}
        {destination ? (
          <Marker
            coordinate={{ latitude: destination.latitude, longitude: destination.longitude }}
            pinColor="#E60000"
            title="Destination"
          />
        ) : null}

        {driverMarkers.map((d) => (
          <Marker
            key={`driver-${d.id}`}
            coordinate={{ latitude: d.coord.latitude, longitude: d.coord.longitude }}
            anchor={{ x: 0.5, y: 0.5 }}
            zIndex={1000}
            rotation={Number.isFinite(d.heading) ? d.heading : 0}
            flat
            tracksViewChanges
            title={d.live ? 'Your driver · live' : 'Driver nearby'}>
            <View
              style={driverMarkerStyles.root}
              collapsable={false}
              {...(Platform.OS === 'android' ? { renderToHardwareTextureAndroid: true } : {})}>
              <View style={driverMarkerStyles.bubble}>
                <Text style={driverMarkerStyles.emoji} accessibilityLabel="Nearby driver">
                  🚗
                </Text>
              </View>
            </View>
          </Marker>
        ))}

        {routeCoords ? (
          <Polyline coordinates={routeCoords} strokeColor="#E60000" strokeWidth={4} />
        ) : fallbackLine ? (
          <Polyline coordinates={fallbackLine} strokeColor="#E60000" strokeWidth={4} />
        ) : null}
      </MapView>
    </View>
  );
}
