import { useCallback, useEffect, useRef, useState } from 'react';

import {
  driverLocationToSocketPayload,
  getShipmentTrackingWebSocketUrl,
  parseShipmentTrackingPayload,
  type TrackedDriverPosition,
} from '@/lib/shipment-tracking-ws';

export type ShipmentTrackingConnection = 'idle' | 'connecting' | 'open' | 'closed' | 'error';

export type UseShipmentTrackingOptions = {
  shipmentId: number | null;
  accessToken: string | null | undefined;
  /** Connect only when true (e.g. active tracking screen). */
  enabled: boolean;
};

export type UseShipmentTrackingResult = {
  connection: ShipmentTrackingConnection;
  lastPosition: TrackedDriverPosition | null;
  error: string | null;
  /** Driver app: send live GPS as JSON (ignored if not connected). */
  sendDriverLocation: (coords: {
    latitude: number;
    longitude: number;
    heading?: number;
    speed?: number;
  }) => void;
};

const INITIAL_BACKOFF_MS = 1200;
const MAX_BACKOFF_MS = 30_000;

export function useShipmentTracking({
  shipmentId,
  accessToken,
  enabled,
}: UseShipmentTrackingOptions): UseShipmentTrackingResult {
  const [connection, setConnection] = useState<ShipmentTrackingConnection>('idle');
  const [lastPosition, setLastPosition] = useState<TrackedDriverPosition | null>(null);
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttemptRef = useRef(0);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intentionalCloseRef = useRef(false);

  const sendDriverLocation = useCallback(
    (coords: { latitude: number; longitude: number; heading?: number; speed?: number }) => {
      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      try {
        ws.send(driverLocationToSocketPayload(coords));
      } catch {
        /* ignore */
      }
    },
    []
  );

  useEffect(() => {
    if (!enabled || shipmentId == null || !accessToken?.trim()) {
      intentionalCloseRef.current = true;
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      wsRef.current?.close();
      wsRef.current = null;
      intentionalCloseRef.current = false;
      setConnection('idle');
      setError(null);
      setLastPosition(null);
      return;
    }

    let cancelled = false;
    const sid = shipmentId;
    const token = accessToken.trim();

    const clearReconnect = () => {
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
    };

    function scheduleReconnect() {
      if (cancelled || intentionalCloseRef.current) return;
      const n = reconnectAttemptRef.current;
      const delay = Math.min(MAX_BACKOFF_MS, INITIAL_BACKOFF_MS * 2 ** Math.min(n, 8));
      reconnectAttemptRef.current = n + 1;
      clearReconnect();
      reconnectTimerRef.current = setTimeout(() => {
        if (!cancelled && !intentionalCloseRef.current) connect();
      }, delay);
    }

    function connect() {
      if (cancelled) return;
      clearReconnect();
      setError(null);
      setConnection('connecting');

      let url: string;
      try {
        url = getShipmentTrackingWebSocketUrl(sid, token);
      } catch (e) {
        setConnection('error');
        setError(e instanceof Error ? e.message : 'Could not build WebSocket URL');
        return;
      }

      if (wsRef.current) {
        intentionalCloseRef.current = true;
        wsRef.current.close();
        wsRef.current = null;
        intentionalCloseRef.current = false;
      }

      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        if (cancelled) return;
        reconnectAttemptRef.current = 0;
        setConnection('open');
      };

      ws.onmessage = (ev) => {
        if (cancelled) return;
        try {
          const raw = ev.data;
          const text = typeof raw === 'string' ? raw : new TextDecoder().decode(raw as ArrayBuffer);
          const parsed = JSON.parse(text) as unknown;
          const pos = parseShipmentTrackingPayload(parsed);
          if (pos) setLastPosition(pos);
        } catch {
          const pos = parseShipmentTrackingPayload(ev.data);
          if (pos) setLastPosition(pos);
        }
      };

      ws.onerror = () => {
        if (!cancelled) setError('WebSocket error');
      };

      ws.onclose = () => {
        wsRef.current = null;
        if (cancelled || intentionalCloseRef.current) {
          return;
        }
        setConnection('connecting');
        scheduleReconnect();
      };
    }

    connect();

    return () => {
      cancelled = true;
      intentionalCloseRef.current = true;
      clearReconnect();
      wsRef.current?.close();
      wsRef.current = null;
      intentionalCloseRef.current = false;
      setConnection('idle');
    };
  }, [enabled, shipmentId, accessToken]);

  return { connection, lastPosition, error, sendDriverLocation };
}
