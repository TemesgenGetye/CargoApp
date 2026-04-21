import { useEffect, useMemo, useRef, useState } from 'react';

import { listNearbyDrivers } from '@/features/shipment/api/drivers-api';
import type { NearbyDriverLocation } from '@/features/shipment/api/types';
import { getApiBaseUrl } from '@/lib/api-config';
import type { LatLng } from '@/lib/geo';


export function useNearbyDrivers(
  accessToken: string | null | undefined,
  userLocation: LatLng | null,
  enabled: boolean
): NearbyDriverLocation[] {
  const [drivers, setDrivers] = useState<NearbyDriverLocation[]>([]);
  const userLLRef = useRef(userLocation);
  userLLRef.current = userLocation;

  const nearbyFetchKey = useMemo(() => {
    if (!enabled || !userLocation) return '';
    return `${userLocation.latitude.toFixed(3)}_${userLocation.longitude.toFixed(3)}`;
  }, [enabled, userLocation]);

  useEffect(() => {
    if (!nearbyFetchKey) {
      setDrivers([]);
      return;
    }
    let cancelled = false;

    const load = async () => {
      const u = userLLRef.current;
      if (!u) return;
      try {
        const list = await listNearbyDrivers(accessToken ?? null, u.latitude, u.longitude);
        const base = getApiBaseUrl();
        console.log('[drivers/nearby]', {
          url: `${base}/api/drivers/nearby/?lat=${u.latitude}&lng=${u.longitude}`,
          count: list.length,
          result: list,
        });
        if (!cancelled) setDrivers(list);
      } catch (e) {
        console.warn('[drivers/nearby] request failed', e);
        if (!cancelled) setDrivers([]);
      }
    };

    load();
    const id = setInterval(load, 30_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [accessToken, nearbyFetchKey]);

  return drivers;
}
