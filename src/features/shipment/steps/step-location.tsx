import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, Text, View } from 'react-native';

import { CargoHeading } from '@/components/cargo/cargo-heading';
import { LocationSearchField } from '@/components/cargo/location-search-field';
import { PrimaryButton } from '@/components/cargo/primary-button';
import { C } from '@/constants/cargo-styles';
import { isLatLngInEthiopia } from '@/lib/ethiopia';
import type { LatLng } from '@/lib/geo';

type Props = {
  onNext: () => void;
  onCancel: () => void;
  pickup: string;
  setPickup: (v: string) => void;
  setPickupCoord: (v: LatLng | null) => void;
  setPickupManual: (v: boolean) => void;
  onResetPickupToGps: () => void;
  userLL: LatLng | null;
  pickupFieldKey: number;
  dropoff: string;
  setDropoff: (v: string) => void;
  setDropoffCoord: (v: LatLng | null) => void;
  destinationFieldKey: number;
};

export function StepLocation({
  onNext,
  onCancel,
  pickup,
  setPickup,
  setPickupCoord,
  setPickupManual,
  onResetPickupToGps,
  userLL,
  pickupFieldKey,
  dropoff,
  setDropoff,
  setDropoffCoord,
  destinationFieldKey,
}: Props) {
  return (
    <>
      <CargoHeading
        title="Shipment Details"
        subtitle="Pickup defaults to your GPS — edit and pick from Google suggestions, or delivery search in Ethiopia."
      />

      <Text className="mb-1.5 text-xs font-semibold text-cargo-muted">Pickup</Text>
      <LocationSearchField
        key={pickupFieldKey}
        placeholder="Current location — search to change"
        searchBias={userLL}
        stackIndex={12}
        value={pickup}
        onChangeText={(t) => {
          setPickup(t);
          setPickupCoord(null);
          setPickupManual(true);
        }}
        onPlaceResolved={({ label, latLng }) => {
          if (!isLatLngInEthiopia(latLng)) {
            Alert.alert('Outside Ethiopia', 'Choose a pickup inside Ethiopia.');
            return;
          }
          setPickup(label);
          setPickupCoord(latLng);
          setPickupManual(true);
        }}
      />
      <Pressable
        onPress={onResetPickupToGps}
        className="mb-4 -mt-1 flex-row items-center self-start rounded-lg py-1 active:opacity-80"
        accessibilityRole="button"
        accessibilityLabel="Reset pickup to current GPS location">
        <Ionicons name="navigate" size={18} color={C.red} />
        <Text className="ml-1.5 text-sm font-semibold text-cargo-red">Use current GPS location</Text>
      </Pressable>

      <Text className="mb-1.5 text-xs font-semibold text-cargo-muted">Destination</Text>
      <LocationSearchField
        key={destinationFieldKey}
        placeholder="Search or type address in Ethiopia"
        searchBias={userLL}
        stackIndex={11}
        value={dropoff}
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
