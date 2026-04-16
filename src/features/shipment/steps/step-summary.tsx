import { CargoHeading } from '@/components/cargo/cargo-heading';
import { PrimaryButton } from '@/components/cargo/primary-button';
import type { Shipment } from '@/features/shipment/api/types';
import { ActivityIndicator, Text, View } from 'react-native';

type Props = {
  status: 'loading' | 'error' | 'success';
  errorMessage: string | null;
  shipment: Shipment | null;
  pickupLabel: string;
  dropoffLabel: string;
  weightKg: string;
  volumeM3: string;
  cargoTypeName: string | null;
  notes: string;
  receiverName: string;
  receiverPhone: string;
  onRetry: () => void;
  /** After reviewing the booked shipment and price */
  onContinue: () => void;
};

function Row({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View className="mb-3 flex-row items-start">
      <Text className="mr-2 text-base">{icon}</Text>
      <View className="min-w-0 flex-1">
        <Text className="text-xs font-semibold uppercase tracking-wide text-cargo-muted">{label}</Text>
        <Text className="mt-0.5 text-[15px] leading-[22px] text-cargo-ink">{value}</Text>
      </View>
    </View>
  );
}

export function StepSummary({
  status,
  errorMessage,
  shipment,
  pickupLabel,
  dropoffLabel,
  weightKg,
  volumeM3,
  cargoTypeName,
  notes,
  receiverName,
  receiverPhone,
  onRetry,
  onContinue,
}: Props) {
  if (status === 'loading') {
    return (
      <>
        <CargoHeading
          title="Booking your shipment"
          subtitle="Creating your order and fetching the estimated price…"
        />
        <View className="items-center py-10">
          <ActivityIndicator size="large" color="#dc2626" />
        </View>
      </>
    );
  }

  if (status === 'error') {
    return (
      <>
        <CargoHeading title="Could not book" subtitle={errorMessage ?? 'Something went wrong.'} />
        <PrimaryButton label="Try again" onPress={onRetry} />
      </>
    );
  }

  const price =
    shipment?.estimated_price != null && shipment.estimated_price !== ''
      ? `${shipment.estimated_price} ETB`
      : '—';

  return (
    <>
      <CargoHeading
        title="Order summary"
        subtitle="Your shipment is booked. Review the details and estimated price below."
      />
      <View className="mb-4 rounded-2xl border border-cargo-border bg-cargo-surface px-4 py-4">
        <Row icon="📍" label="Pickup" value={pickupLabel || '—'} />
        <Row icon="🎯" label="Drop-off" value={dropoffLabel || '—'} />
        <Row icon="📦" label="Weight" value={`${weightKg || '—'} kg`} />
        <Row icon="📐" label="Volume" value={`${volumeM3 || '—'} m³`} />
        <Row icon="🏷️" label="Cargo type" value={cargoTypeName ?? '—'} />
        {notes.trim() ? <Row icon="📝" label="Notes" value={notes.trim()} /> : null}
        <View className="my-3 border-t border-cargo-border" />
        <Row icon="👤" label="Receiver" value={receiverName || '—'} />
        <Row icon="📱" label="Phone" value={receiverPhone || '—'} />
      </View>

      <View className="mb-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-4 py-4">
        <Text className="mb-1 text-center text-xs font-semibold uppercase tracking-wide text-emerald-800">
          Estimated price
        </Text>
        <Text className="text-center text-2xl font-bold text-emerald-900">{price}</Text>
        <Text className="mt-2 text-center text-xs leading-4 text-emerald-800/80">
          Final price may be adjusted when the driver completes pickup.
        </Text>
      </View>

      <PrimaryButton label="Find a driver" onPress={onContinue} />
    </>
  );
}
