import { Pressable, Text, View } from 'react-native';

type Props = {
  title: string;
  meta: string;
  onDetail?: () => void;
};

export function OrderSummaryCard({ title, meta, onDetail }: Props) {
  return (
    <View className="mb-3 rounded-2xl bg-white px-4 py-3 shadow-sm">
      <View className="flex-row items-start justify-between">
        <View className="min-w-0 flex-1 pr-3">
          <Text className="text-base font-bold text-cargo-ink">{title}</Text>
          <Text className="mt-1 text-sm text-cargo-muted">{meta}</Text>
        </View>
        <Pressable
          onPress={onDetail}
          className="rounded-full border border-cargo-red px-3 py-1.5 active:opacity-90">
          <Text className="text-xs font-semibold text-cargo-red">Detail</Text>
        </Pressable>
      </View>
    </View>
  );
}
