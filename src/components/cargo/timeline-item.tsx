import { Text, View } from 'react-native';

type Props = { title: string; subtitle: string; isLast?: boolean };

export function TimelineItem({ title, subtitle, isLast }: Props) {
  return (
    <View className="flex-row">
      <View className="mr-3 w-[14px] items-center">
        <View className="h-2.5 w-2.5 rounded-full bg-cargo-red" />
        {!isLast ? (
          <View className="mt-0.5 min-h-[28px] w-0.5 flex-1 bg-cargo-border" />
        ) : null}
      </View>
      <View className={`min-w-0 flex-1 ${isLast ? 'pb-0' : 'pb-5'}`}>
        <Text className="text-[15px] font-semibold text-cargo-ink">{title}</Text>
        <Text className="mt-0.5 text-sm text-cargo-muted">{subtitle}</Text>
      </View>
    </View>
  );
}
