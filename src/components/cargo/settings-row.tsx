import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

type Props = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  showChevron?: boolean;
  onPress?: () => void;
  isLast?: boolean;
};

export function SettingsRow({
  icon,
  title,
  subtitle,
  showChevron = true,
  onPress,
  isLast,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center px-4 py-3.5 active:bg-slate-50 ${!isLast ? 'border-b border-cargo-surface' : ''}`}>
      <Ionicons name={icon} size={22} color="#64748b" style={{ marginRight: 12 }} />
      <View className="min-w-0 flex-1">
        <Text className="text-[15px] font-semibold text-cargo-ink">{title}</Text>
        {subtitle ? <Text className="mt-0.5 text-xs text-cargo-muted">{subtitle}</Text> : null}
      </View>
      {showChevron ? <Ionicons name="chevron-forward" size={18} color="#cbd5e1" /> : null}
    </Pressable>
  );
}
