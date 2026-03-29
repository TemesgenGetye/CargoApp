import { CargoField } from '@/components/cargo/cargo-field';
import { CargoHeading } from '@/components/cargo/cargo-heading';
import { EstimationBanner } from '@/components/cargo/estimation-banner';
import { PrimaryButton } from '@/components/cargo/primary-button';

type Props = {
  onNext: () => void;
  weight: string;
  type: string;
  notes: string;
  setWeight: (v: string) => void;
  setType: (v: string) => void;
  setNotes: (v: string) => void;
};

export function StepCargo({ onNext, weight, type, notes, setWeight, setType, setNotes }: Props) {
  return (
    <>
      <CargoHeading title="Cargo Detail" subtitle="Enter the cargo details." />
      <CargoField placeholder="Cargo weight" value={weight} onChangeText={setWeight} />
      <CargoField placeholder="Cargo type" value={type} onChangeText={setType} />
      <CargoField placeholder="Special handling notes" value={notes} onChangeText={setNotes} />
      <EstimationBanner amount="489.45" />
      <PrimaryButton label="Proceed" onPress={onNext} />
    </>
  );
}
