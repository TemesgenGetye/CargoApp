import { Ionicons } from '@expo/vector-icons';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
    <Modal
      visible={visible}
      animationType="fade"
      transparent={false}
      statusBarTranslucent
      presentationStyle={Platform.OS === 'ios' ? 'fullScreen' : undefined}
      onRequestClose={onClose}>
      <SafeAreaView style={styles.safe} edges={['top', 'right', 'bottom', 'left']}>
        <View style={styles.body}>
          <View className="mb-4 items-center">
            <View className="h-16 w-16 items-center justify-center rounded-full bg-emerald-500">
              <Ionicons name="checkmark" size={36} color="#fff" />
            </View>
          </View>
          <Text className="mb-3 text-center text-xl font-bold text-cargo-ink">You ordered successfully</Text>
          <Text className="mb-8 text-center text-sm leading-5 text-cargo-muted">{priceLine}</Text>
        </View>
        <Pressable onPress={onClose} style={styles.footer} accessibilityRole="button">
          <Text className="text-center text-[13px] font-bold uppercase tracking-wide text-cargo-red">
            Keep browsing
          </Text>
        </Pressable>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    width: '100%',
    backgroundColor: '#ffffff',
  },
  body: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  footer: {
    paddingVertical: 20,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 8 : 20,
  },
});
