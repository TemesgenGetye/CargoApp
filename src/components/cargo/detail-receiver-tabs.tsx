import { Pressable, Text, View } from 'react-native';

type Mode = 'details' | 'receiver' | 'summary';

type Props = {
  mode: Mode;
  onChange: (m: Mode) => void;
};

export function DetailReceiverTabs({ mode, onChange }: Props) {
  return (
    <View className="mb-5 flex-row flex-wrap gap-6">
      <Pressable
        onPress={() => onChange('details')}
        className={`border-b-2 pb-2 ${mode === 'details' ? 'border-cargo-red' : 'border-transparent'}`}>
        <Text
          className={`text-base ${mode === 'details' ? 'font-bold text-cargo-ink' : 'font-normal text-cargo-muted'}`}>
          Details
        </Text>
      </Pressable>
      <Pressable
        onPress={() => onChange('receiver')}
        className={`border-b-2 pb-2 ${mode === 'receiver' ? 'border-cargo-red' : 'border-transparent'}`}>
        <Text
          className={`text-base ${mode === 'receiver' ? 'font-bold text-cargo-ink' : 'font-normal text-cargo-muted'}`}>
          Receiver
        </Text>
      </Pressable>
      <Pressable
        onPress={() => onChange('summary')}
        className={`border-b-2 pb-2 ${mode === 'summary' ? 'border-cargo-red' : 'border-transparent'}`}>
        <Text
          className={`text-base ${mode === 'summary' ? 'font-bold text-cargo-ink' : 'font-normal text-cargo-muted'}`}>
          Summary
        </Text>
      </Pressable>
    </View>
  );
}
