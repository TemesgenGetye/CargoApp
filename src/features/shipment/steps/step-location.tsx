import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { CargoHeading } from '@/components/cargo/cargo-heading';
import { LocationSearchField } from '@/components/cargo/location-search-field';
import { PrimaryButton } from '@/components/cargo/primary-button';
import { C } from '@/constants/cargo-styles';
import type { LatLng } from '@/lib/geo';

type Props = {
  onNext: () => void;
  onCancel: () => void;
  pickupLabel: string;
  dropoff: string;
  setDropoff: (v: string) => void;
  setDropoffCoord: (v: LatLng | null) => void;
  destinationFieldKey: number;
};

export function StepLocation({
  onNext,
  onCancel,
  pickupLabel,
  dropoff,
  setDropoff,
  setDropoffCoord,
  destinationFieldKey,
}: Props) {
  return (
    <>
      <CargoHeading
        title="Shipment Details"
        subtitle="Pickup is your live GPS location. Search delivery inside Ethiopia only."
      />
      <View className="mb-3 flex-row items-start rounded-2xl bg-cargo-surface px-4 py-3.5">
        <View className="min-w-0 flex-1 pr-2">
          <Text className="mb-1 text-xs font-semibold text-cargo-muted">Pickup · your current location</Text>
          <Text className="text-base leading-[22px] text-cargo-ink" numberOfLines={3}>
            {pickupLabel || 'Getting your location…'}
          </Text>
        </View>
        <Ionicons name="navigate" size={22} color={C.red} />
      </View>

      <Text className="mb-1.5 text-xs font-semibold text-cargo-muted">Destination</Text>
      <LocationSearchField
        key={destinationFieldKey}
        placeholder="Search or type address in Ethiopia"
        value={dropoff}
        stackIndex={11}
        onChangeText={(t) => {
          setDropoff(t);
          setDropoffCoord(null);
        }}
        onPlaceResolved={({ label, latLng }) => {
          setDropoff(label);
          setDropoffCoord(latLng);
        }}
      />

      <View className="mt-1 flex-row items-center">
        <Pressable
          onPress={onCancel}
          className="rounded-2xl border border-cargo-border bg-white px-[18px] py-3.5 active:bg-cargo-surface"
          accessibilityRole="button"
          accessibilityLabel="Clear destination">
          <Text className="text-base font-semibold text-cargo-muted">Cancel</Text>
        </Pressable>
        <View className="w-3" />
        <View className="min-w-0 flex-1">
          <PrimaryButton label="Proceed" onPress={onNext} className="mt-0 flex-1" />
        </View>
      </View>
    </>
  );
}
