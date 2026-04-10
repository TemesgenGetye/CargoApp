import { CargoField } from '@/components/cargo/cargo-field';
import { CargoHeading } from '@/components/cargo/cargo-heading';
import { EstimationBanner } from '@/components/cargo/estimation-banner';
import { PrimaryButton } from '@/components/cargo/primary-button';
import type { CargoType } from '@/features/shipment/api/types';
import { C } from '@/constants/cargo-styles';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

type Props = {
  onNext: () => void;
  weight: string;
  volume: string;
  notes: string;
  cargoTypes: CargoType[];
  cargoTypesLoading: boolean;
  cargoTypeId: number | null;
  setWeight: (v: string) => void;
  setVolume: (v: string) => void;
  setNotes: (v: string) => void;
  setCargoTypeId: (id: number | null) => void;
};

export function StepCargo({
  onNext,
  weight,
  volume,
  notes,
  cargoTypes,
  cargoTypesLoading,
  cargoTypeId,
  setWeight,
  setVolume,
  setNotes,
  setCargoTypeId,
}: Props) {
  return (
    <>
      <CargoHeading title="Cargo Detail" subtitle="Choose cargo type, weight, and volume." />
      <Text className="mb-2 text-xs font-semibold text-cargo-muted">Cargo type</Text>
      {cargoTypesLoading ? (
        <View className="mb-3 items-center py-6">
          <ActivityIndicator color={C.red} />
          <Text className="mt-2 text-sm text-cargo-muted">Loading types…</Text>
        </View>
      ) : cargoTypes.length === 0 ? (
        <Text className="mb-3 text-sm text-cargo-muted">No cargo types available. Pull to refresh later.</Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mb-3 -mx-1"
          contentContainerStyle={{ paddingHorizontal: 4 }}>
          {cargoTypes.map((ct) => {
            const selected = cargoTypeId === ct.id;
            return (
              <Pressable
                key={ct.id}
                onPress={() => setCargoTypeId(ct.id)}
                className={`mr-2 min-w-[120px] max-w-[160px] rounded-2xl border px-3 py-3 ${
                  selected ? 'border-cargo-red bg-red-50' : 'border-cargo-border bg-white'
                }`}>
                <Text className={`text-sm font-semibold ${selected ? 'text-cargo-red' : 'text-cargo-ink'}`}>
                  {ct.name}
                </Text>
                <Text className="mt-1 text-[11px] leading-4 text-cargo-muted" numberOfLines={2}>
                  {[ct.fragile && 'Fragile', ct.hazardous && 'Hazardous', ct.requires_special_vehicle && 'Special vehicle']
                    .filter(Boolean)
                    .join(' · ') || 'Standard'}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
      <CargoField
        placeholder="Weight (kg)"
        value={weight}
        onChangeText={setWeight}
        keyboardType="decimal-pad"
      />
      <CargoField
        placeholder="Volume (m³)"
        value={volume}
        onChangeText={setVolume}
        keyboardType="decimal-pad"
      />
      <CargoField placeholder="Description / special handling" value={notes} onChangeText={setNotes} multiline />
      <EstimationBanner amount="—" />
      <PrimaryButton label="Proceed" onPress={onNext} />
    </>
  );
}
