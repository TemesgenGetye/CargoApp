import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, Text, View } from 'react-native';

type Props = {
  visible: boolean;
  onClose: () => void;
  /** Shown when provided (e.g. server `estimated_price` after `POST /api/shipments/`) */
  estimatedPrice?: string | null;
};

export function SuccessModal({ visible, onClose, estimatedPrice }: Props) {
  const priceLine =
    estimatedPrice != null && estimatedPrice !== '' && estimatedPrice !== '—'
      ? `Estimated price: ${estimatedPrice} ETB`
      : 'Your order is confirmed. Cargo will be picked up within the estimated window.';

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable
        className="flex-1 items-center justify-center bg-black/45 p-6"
        onPress={onClose}>
        <Pressable
          className="w-full max-w-[400px] rounded-3xl bg-white px-6 py-8"
          onPress={(e) => e.stopPropagation()}>
          <View className="mb-4 items-center">
            <View className="h-16 w-16 items-center justify-center rounded-full bg-emerald-500">
              <Ionicons name="checkmark" size={36} color="#fff" />
            </View>
          </View>
          <Text className="mb-3 text-center text-xl font-bold text-cargo-ink">You ordered successfully</Text>
          <Text className="mb-6 text-center text-sm leading-5 text-cargo-muted">{priceLine}</Text>
          <Pressable onPress={onClose} className="py-2">
            <Text className="text-center text-[13px] font-bold uppercase tracking-wide text-cargo-red">
              Keep browsing
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
