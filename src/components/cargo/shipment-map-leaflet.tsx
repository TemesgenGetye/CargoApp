import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { useNearbyDrivers } from '@/features/shipment/hooks/use-nearby-drivers';
import { parseDriverLocationString } from '@/lib/driver-location';
import type { LatLng } from '@/lib/geo';
import { fetchDrivingRoute } from '@/lib/osrm-route';

export type ShipmentMapLeafletProps = {
  userLocation: LatLng | null;
  pickup: LatLng | null;
  destination: LatLng | null;
  accessToken?: string | null;
  trackedDriver?: { latitude: number; longitude: number; heading?: number } | null;
  findingDriverMode?: boolean;
  onMapPress: () => void;
  onMapLongPress: (coord: LatLng) => void;
};

/** Leaflet + OpenStreetMap tiles inside a WebView (web / fallback). */
const OSM_LEAFLET_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="" />
  <style>
    html, body, #map { height: 100%; margin: 0; padding: 0; background: #e2e8f0; }
    .leaflet-control-attribution { font-size: 10px; }
    .cargo-driver-marker { background: transparent !important; border: none !important; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
  <script>
    (function () {
      var map = null;
      var userM = null, pickupM = null, destM = null, line = null;
      var driverLayers = [];

      function driverIcon(heading) {
        var deg = typeof heading === 'number' && isFinite(heading) ? heading : 0;
        return L.divIcon({
          className: 'cargo-driver-marker',
          html:
            '<div style="transform:rotate(' +
            deg +
            'deg);width:36px;height:36px;border-radius:10px;background:#0f172a;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.35);text-align:center;line-height:32px;font-size:18px;">🚗</div>',
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        });
      }

      function post(msg) {
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify(msg));
        }
      }

      function addMarker(latlng, color, r) {
        var c = L.circleMarker(latlng, {
          radius: r || 8,
          color: color,
          fillColor: color,
          fillOpacity: 0.92,
          weight: 2,
        });
        c.addTo(map);
        return c;
      }

      function ensureMap() {
        if (map) return;
        map = L.map('map', { zoomControl: true, attributionControl: true }).setView([9.032, 38.748], 13);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · Routes <a href="http://project-osrm.org/">OSRM</a>',
          maxZoom: 19,
        }).addTo(map);
        setupGestures();
      }

      function setupGestures() {
        var el = map.getContainer();
        var longPressTimer = null;
        var touchStart = 0;
        var startPt = null;
        var moved = false;
        var longPressFired = false;

        el.addEventListener(
          'touchstart',
          function (e) {
            if (e.touches.length !== 1) return;
            var t0 = e.touches[0];
            startPt = { x: t0.clientX, y: t0.clientY };
            moved = false;
            longPressFired = false;
            touchStart = Date.now();
            clearTimeout(longPressTimer);
            longPressTimer = setTimeout(function () {
              if (!moved && map) {
                longPressFired = true;
                var latlng = map.mouseEventToLatLng(t0);
                post({ type: 'longPress', lat: latlng.lat, lng: latlng.lng });
              }
            }, 580);
          },
          { passive: true }
        );
        el.addEventListener(
          'touchmove',
          function (e) {
            if (e.touches.length && startPt) {
              var t = e.touches[0];
              if (Math.hypot(t.clientX - startPt.x, t.clientY - startPt.y) > 12) {
                moved = true;
                clearTimeout(longPressTimer);
              }
            }
          },
          { passive: true }
        );
        el.addEventListener(
          'touchend',
          function () {
            clearTimeout(longPressTimer);
            if (!moved && !longPressFired && Date.now() - touchStart < 450) {
              post({ type: 'mapPress' });
            }
          },
          { passive: true }
        );

        map.on('click', function (e) {
          if (e && e.originalEvent && e.originalEvent.pointerType === 'touch') return;
          if (typeof window !== 'undefined' && 'ontouchstart' in window) return;
          post({ type: 'mapPress' });
        });
        map.on('contextmenu', function (e) {
          L.DomEvent.preventDefault(e.originalEvent);
          post({ type: 'longPress', lat: e.latlng.lat, lng: e.latlng.lng });
        });
      }

      window.__applyCargoMap = function (data) {
        ensureMap();
        driverLayers.forEach(function (l) {
          if (l) map.removeLayer(l);
        });
        driverLayers = [];
        [userM, pickupM, destM, line].forEach(function (l) {
          if (l) map.removeLayer(l);
        });
        userM = pickupM = destM = line = null;

        var ul = data.userLocation;
        var pk = data.pickup;
        var dr = data.destination;
        var bounds = [];

        if (ul) {
          userM = addMarker([ul.latitude, ul.longitude], '#2563eb', 7);
          bounds.push([ul.latitude, ul.longitude]);
        }
        if (pk) {
          pickupM = addMarker([pk.latitude, pk.longitude], '#16a34a', 9);
          bounds.push([pk.latitude, pk.longitude]);
        }
        if (dr) {
          destM = addMarker([dr.latitude, dr.longitude], '#E60000', 9);
          bounds.push([dr.latitude, dr.longitude]);
        }
        var path = data.routePath;
        if (Array.isArray(path) && path.length >= 2) {
          var latlngs = path.map(function (p) {
            return [p.latitude, p.longitude];
          });
          latlngs.forEach(function (ll) {
            bounds.push(ll);
          });
          line = L.polyline(latlngs, { color: '#E60000', weight: 4, opacity: 0.88 }).addTo(map);
        } else if (pk && dr) {
          line = L.polyline(
            [
              [pk.latitude, pk.longitude],
              [dr.latitude, dr.longitude],
            ],
            { color: '#E60000', weight: 4, opacity: 0.88 }
          ).addTo(map);
        }

        var drvs = data.drivers;
        if (Array.isArray(drvs)) {
          drvs.forEach(function (d) {
            if (typeof d.latitude !== 'number' || typeof d.longitude !== 'number') return;
            var m = L.marker([d.latitude, d.longitude], { icon: driverIcon(d.heading) }).addTo(map);
            driverLayers.push(m);
            bounds.push([d.latitude, d.longitude]);
          });
        }

        if (bounds.length === 1) {
          map.setView(bounds[0], 14);
        } else if (bounds.length > 1) {
          map.fitBounds(bounds, { padding: [52, 52], maxZoom: 15 });
        }
      };
    })();
  </script>
</body>
</html>`;

type MapPayload = {
  userLocation: LatLng | null;
  pickup: LatLng | null;
  destination: LatLng | null;
  routePath: LatLng[] | null;
  drivers: { id: number; latitude: number; longitude: number; heading: number }[];
};

function buildMapPayload(
  userLocation: LatLng | null,
  pickup: LatLng | null,
  destination: LatLng | null,
  routePath: LatLng[] | null,
  drivers: { id: number; latitude: number; longitude: number; heading: number }[]
): MapPayload {
  return { userLocation, pickup, destination, routePath, drivers };
}

export function ShipmentMapLeaflet({
  userLocation,
  pickup,
  destination,
  accessToken = null,
  trackedDriver = null,
  findingDriverMode = false,
  onMapPress,
  onMapLongPress,
}: ShipmentMapLeafletProps) {
  const ref = useRef<WebView>(null);
  const [routePath, setRoutePath] = useState<LatLng[] | null>(null);
  const nearbyDrivers = useNearbyDrivers(
    accessToken,
    userLocation,
    Boolean(userLocation) && !trackedDriver
  );

  const driverPins = useMemo(() => {
    if (trackedDriver) {
      return [
        {
          id: -1,
          latitude: trackedDriver.latitude,
          longitude: trackedDriver.longitude,
          heading: Number.isFinite(trackedDriver.heading) ? (trackedDriver.heading as number) : 0,
        },
      ];
    }
    return nearbyDrivers
      .map((d) => {
        const coord = parseDriverLocationString(d.location);
        if (!coord) return null;
        return {
          id: d.id,
          latitude: coord.latitude,
          longitude: coord.longitude,
          heading: Number.isFinite(d.heading) ? d.heading : 0,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x != null);
  }, [nearbyDrivers, trackedDriver]);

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

  const payload = useMemo(
    () => buildMapPayload(userLocation, pickup, destination, routePath, driverPins),
    [userLocation, pickup, destination, routePath, driverPins]
  );

  const inject = useCallback(() => {
    const json = JSON.stringify(payload);
    ref.current?.injectJavaScript(`try { window.__applyCargoMap(${json}); } catch (e) {} true;`);
  }, [payload]);

  useEffect(() => {
    inject();
  }, [inject]);

  const onMessage = useCallback(
    (e: { nativeEvent: { data: string } }) => {
      try {
        const msg = JSON.parse(e.nativeEvent.data) as { type?: string; lat?: number; lng?: number };
        if (msg.type === 'mapPress') onMapPress();
        if (msg.type === 'longPress' && typeof msg.lat === 'number' && typeof msg.lng === 'number') {
          onMapLongPress({ latitude: msg.lat, longitude: msg.lng });
        }
      } catch {
        /* ignore */
      }
    },
    [onMapPress, onMapLongPress]
  );

  return (
    <View className="flex-1">
      <WebView
        ref={ref}
        className="flex-1"
        source={{ html: OSM_LEAFLET_HTML, baseUrl: 'https://tile.openstreetmap.org' }}
        originWhitelist={['*']}
        onMessage={onMessage}
        onLoadEnd={inject}
        javaScriptEnabled
        domStorageEnabled
        setSupportMultipleWindows={false}
        androidLayerType="hardware"
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        cacheEnabled
        {...(Platform.OS === 'ios' ? { allowsBackForwardNavigationGestures: false } : {})}
      />
    </View>
  );
}
