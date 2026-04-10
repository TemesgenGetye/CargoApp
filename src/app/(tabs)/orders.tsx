import { useFocusEffect } from '@react-navigation/native';
import { Image } from 'expo-image';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

import { FeedbackChip } from '@/components/cargo/feedback-chip';
import { OrderSummaryCard } from '@/components/cargo/order-summary-card';
import { PrimaryButton } from '@/components/cargo/primary-button';
import { StatusPill } from '@/components/cargo/status-pill';
import { TimelineItem } from '@/components/cargo/timeline-item';
import { Design } from '@/constants/design-assets';
import type { Shipment } from '@/features/shipment/api/types';
import { fetchShipments } from '@/features/shipment/store/shipment-slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

const ORDER_META_FALLBACK = '495.85 ETB • 4 items • 20 kg';

const TERMINAL_STATUSES = new Set(['delivered', 'cancelled', 'completed']);

function formatShipmentMeta(s: Shipment): string {
  const price = s.final_price ?? s.estimated_price ?? '—';
  const priceStr = typeof price === 'string' ? price : String(price);
  return `${priceStr} ETB • ${s.weight} kg • ${s.volume} m³`;
}

function shipmentTitle(s: Shipment): string {
  const d = s.description?.trim();
  if (d) {
    return d.length > 48 ? `${d.slice(0, 45)}…` : d;
  }
  const p = String(s.pickup_address).split(',')[0]?.trim() ?? 'Pickup';
  const drop = String(s.dropoff_address).split(',')[0]?.trim() ?? 'Dropoff';
  return `${p} → ${drop}`;
}

function statusCopy(status: string): { label: string; sub: string } {
  const key = status.toLowerCase();
  const map: Record<string, { label: string; sub: string }> = {
    created: { label: 'Order created', sub: 'Your shipment is being prepared' },
    matching: { label: 'Finding a driver', sub: 'We are matching you with a driver' },
    assigned: { label: 'Driver assigned', sub: 'Your driver is on the way' },
    picked_up: { label: 'Picked up', sub: 'Cargo collected from pickup' },
    in_transit: { label: 'On the way', sub: 'Heading to drop-off' },
    delivered: { label: 'Delivered', sub: 'Shipment completed' },
  };
  return (
    map[key] ?? {
      label: key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      sub: 'Shipment update',
    }
  );
}

export default function OrdersTab() {
  const tabBarHeight = useBottomTabBarHeight();
  const dispatch = useAppDispatch();
  const accessToken = useAppSelector((s) => s.auth.accessToken);
  const shipments = useAppSelector((s) => s.shipment.shipments);
  const shipmentsStatus = useAppSelector((s) => s.shipment.shipmentsStatus);
  const shipmentsError = useAppSelector((s) => s.shipment.shipmentsError);

  const [rateOpen, setRateOpen] = useState(false);
  const [tags, setTags] = useState<Record<string, boolean>>({
    'On time': true,
    Clean: true,
    Careful: true,
    'Good service': false,
    'Work hard': false,
    Polite: false,
  });

  const toggle = (k: string) => setTags((t) => ({ ...t, [k]: !t[k] }));

  useFocusEffect(
    useCallback(() => {
      if (accessToken) {
        dispatch(fetchShipments());
      }
    }, [dispatch, accessToken])
  );

  const sortedShipments = useMemo(() => {
    return [...shipments].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [shipments]);

  const activeShipment = useMemo(() => {
    return sortedShipments.find((s) => !TERMINAL_STATUSES.has(String(s.status).toLowerCase()));
  }, [sortedShipments]);

  const historyShipments = sortedShipments;

  return (
    <ScrollView
      className="flex-1 bg-cargo-slateBg"
      contentContainerStyle={{ paddingBottom: tabBarHeight + 24, paddingTop: 12 }}
      keyboardShouldPersistTaps="handled">
      <View className="px-4">
        {!rateOpen && (
          <>
            <Image
              source={Design.ordersHero}
              className="mb-4 h-40 w-full rounded-2xl"
              contentFit="cover"
            />
            <Text className="mb-4 text-2xl font-bold text-cargo-ink">Your orders</Text>

            {accessToken && shipmentsStatus === 'loading' && (
              <View className="mb-4 items-center py-6">
                <ActivityIndicator size="small" color="#dc2626" />
              </View>
            )}

            {accessToken && shipmentsError && shipmentsStatus === 'failed' && (
              <Text className="mb-3 text-sm text-amber-700">{shipmentsError}</Text>
            )}

            {activeShipment ? (
              <>
                {(() => {
                  const { label, sub } = statusCopy(activeShipment.status);
                  return <StatusPill label={label} sub={sub} />;
                })()}
                <OrderSummaryCard
                  title={shipmentTitle(activeShipment)}
                  meta={formatShipmentMeta(activeShipment)}
                />
                <View className="mb-3 rounded-2xl bg-white p-4 shadow-sm">
                  <TimelineItem
                    title={shipmentTitle(activeShipment)}
                    subtitle={`Pickup · ${activeShipment.pickup_address}`}
                  />
                  <TimelineItem
                    title="Drop-off"
                    subtitle={`Delivery · ${activeShipment.dropoff_address}`}
                    isLast
                  />
                </View>
                {accessToken ? (
                  <View className="mb-4 rounded-2xl bg-white p-4 shadow-sm">
                    <Text className="text-[15px] font-bold text-cargo-ink">Driver & contact</Text>
                    <Text className="mt-1 text-sm text-cargo-muted">
                      Phone and chat unlock when a driver is assigned to this shipment.
                    </Text>
                  </View>
                ) : (
                  <View className="mb-4 flex-row items-center rounded-2xl bg-white p-4 shadow-sm">
                    <Image
                      source={{ uri: 'https://i.pravatar.cc/100?img=12' }}
                      className="mr-3 h-14 w-14 rounded-full"
                    />
                    <View className="min-w-0 flex-1">
                      <Text className="text-[15px] font-bold text-cargo-ink">Abebe Balcha · Pickup</Text>
                      <Text className="mt-1 text-sm text-cargo-muted">+251 911 000 000</Text>
                    </View>
                    <Pressable className="mr-2 h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
                      <Text>📞</Text>
                    </Pressable>
                    <Pressable className="h-10 w-10 items-center justify-center rounded-full bg-orange-100">
                      <Text>💬</Text>
                    </Pressable>
                  </View>
                )}
              </>
            ) : accessToken && shipmentsStatus === 'succeeded' && sortedShipments.length === 0 ? (
              <Text className="mb-4 text-sm text-cargo-muted">
                No shipments yet. Create one from the Shipment tab.
              </Text>
            ) : accessToken &&
              shipmentsStatus === 'succeeded' &&
              sortedShipments.length > 0 &&
              !activeShipment ? (
              <Text className="mb-4 text-sm text-cargo-muted">
                No active delivery. See history below.
              </Text>
            ) : !accessToken ? (
              <Text className="mb-4 text-sm text-cargo-muted">Sign in to track your shipments here.</Text>
            ) : null}

            <PrimaryButton label="Rate driver" onPress={() => setRateOpen(true)} />
          </>
        )}

        {rateOpen && (
          <View className="mt-2">
            <Text className="mb-6 text-center text-[22px] font-bold text-cargo-ink">Rate driver</Text>
            <View className="items-center">
              <Image
                source={{ uri: 'https://i.pravatar.cc/160?img=12' }}
                className="mb-3 h-28 w-28 rounded-full"
              />
              <Text className="text-[15px] font-bold text-cargo-ink">Abebe Balcha</Text>
              <Text className="mt-1 text-amber-600">★★★★★ Excellent</Text>
            </View>
            <View className="mt-4 items-center">
              <View className="rounded-full bg-cargo-red px-4 py-1">
                <Text className="text-[11px] font-bold uppercase text-white">Completed</Text>
              </View>
              <Text className="mt-2 text-center font-semibold text-cargo-ink">Total price : 481 ETB</Text>
            </View>
            <View className="mt-3 flex-row flex-wrap justify-center">
              {Object.keys(tags).map((k) => (
                <FeedbackChip key={k} label={k} selected={tags[k]} onPress={() => toggle(k)} />
              ))}
            </View>
            <TextInput
              placeholder="Add a comment..."
              placeholderTextColor="#94a3b8"
              multiline
              className="mt-4 min-h-[88px] rounded-2xl bg-white px-4 py-3 text-base text-cargo-ink"
            />
            <PrimaryButton label="Next" onPress={() => setRateOpen(false)} />
            <Pressable onPress={() => setRateOpen(false)} className="py-3">
              <Text className="text-center text-sm text-cargo-muted">Skip for now</Text>
            </Pressable>
          </View>
        )}

        {!rateOpen && (
          <View className="mt-8">
            <View className="mb-3 flex-row items-center">
              <View className="mr-2 h-10 w-10 items-center justify-center rounded-xl bg-cargo-red">
                <Text className="text-lg">📋</Text>
              </View>
              <View>
                <Text className="text-lg font-bold text-cargo-ink">History</Text>
                <Text className="text-sm text-cargo-muted">Past and current orders</Text>
              </View>
            </View>

            {!accessToken && (
              <Text className="mb-3 text-sm text-cargo-muted">Sign in to load your order history.</Text>
            )}

            {accessToken && historyShipments.length === 0 && shipmentsStatus === 'succeeded' && (
              <Text className="mb-3 text-sm text-cargo-muted">No orders in your history yet.</Text>
            )}

            {accessToken &&
              historyShipments.map((s) => (
                <OrderSummaryCard
                  key={s.id}
                  title={shipmentTitle(s)}
                  meta={`${String(s.status)} · ${formatShipmentMeta(s)}`}
                />
              ))}

            {!accessToken &&
              ['Yebet Eka megenagna order', 'Office supplies batch', 'Furniture move'].map((t) => (
                <OrderSummaryCard key={t} title={t} meta={ORDER_META_FALLBACK} />
              ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
