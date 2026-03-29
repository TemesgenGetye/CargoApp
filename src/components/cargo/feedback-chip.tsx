import { Pressable, Text } from 'react-native';

type Props = { label: string; selected: boolean; onPress: () => void };

export function FeedbackChip({ label, selected, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      className={`m-1 rounded-full border px-4 py-2 ${selected ? 'border-cargo-red bg-red-50' : 'border-cargo-border bg-slate-50'}`}>
      <Text className={`text-sm font-medium ${selected ? 'text-cargo-red' : 'text-cargo-muted'}`}>
        {label}
      </Text>
    </Pressable>
  );
}
