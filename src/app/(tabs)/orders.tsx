import { useState } from 'react';
import { Image } from 'expo-image';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

import { FeedbackChip } from '@/components/cargo/feedback-chip';
import { OrderSummaryCard } from '@/components/cargo/order-summary-card';
import { PrimaryButton } from '@/components/cargo/primary-button';
import { StatusPill } from '@/components/cargo/status-pill';
import { TimelineItem } from '@/components/cargo/timeline-item';
import { Design } from '@/constants/design-assets';

const ORDER_META = '495.85 ETB • 4 items • 20 kg';

export default function OrdersTab() {
  const tabBarHeight = useBottomTabBarHeight();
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
            <StatusPill label="Arriving to your location" sub="Coming within 3 minutes" />
            <OrderSummaryCard title="Yebet Eka megenagna order" meta={ORDER_META} />
            <View className="mb-3 rounded-2xl bg-white p-4 shadow-sm">
              <TimelineItem title="Sofa with all details" subtitle="Pickup · Bole, 2:30 PM" />
              <TimelineItem
                title="Megenagna Zefenesh"
                subtitle="Delivery · Megenagna, 3:15 PM"
                isLast
              />
            </View>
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
                <Text className="text-sm text-cargo-muted">History records</Text>
              </View>
            </View>
            {['Yebet Eka megenagna order', 'Office supplies batch', 'Furniture move'].map((t) => (
              <OrderSummaryCard key={t} title={t} meta={ORDER_META} />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
