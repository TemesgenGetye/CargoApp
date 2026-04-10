import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DetailReceiverTabs } from '@/components/cargo/detail-receiver-tabs';
import { ShipmentMap } from '@/components/cargo/shipment-map';
import { SuccessModal } from '@/components/cargo/success-modal';
import { createShipmentThunk, fetchCargoTypes } from '@/features/shipment/store/shipment-slice';
import { StepCargo } from '@/features/shipment/steps/step-cargo';
import { StepLocation } from '@/features/shipment/steps/step-location';
import { StepReceiver } from '@/features/shipment/steps/step-receiver';
import { isLatLngInEthiopia } from '@/lib/ethiopia';
import { ensureLocationPermission, reverseGeocodeLabel, type LatLng } from '@/lib/geo';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

type Step = 0 | 1 | 2;

const SCREEN_H = Dimensions.get('window').height;
const SHEET_EXPANDED = Math.round(SCREEN_H * 0.58);
const SHEET_COLLAPSED = 88;

export function ShipmentHome() {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const accessToken = useAppSelector((s) => s.auth.accessToken);
  const { cargoTypes, cargoStatus } = useAppSelector((s) => s.shipment);

  const [step, setStep] = useState<Step>(0);
  const [tab, setTab] = useState<'details' | 'receiver'>('details');
  const [success, setSuccess] = useState(false);
  const [successPrice, setSuccessPrice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sheetExpanded, setSheetExpanded] = useState(true);
  const sheetHeight = useRef(new Animated.Value(SHEET_EXPANDED)).current;

  const [userLL, setUserLL] = useState<LatLng | null>(null);
  const [pickupCoord, setPickupCoord] = useState<LatLng | null>(null);
  const [dropoffCoord, setDropoffCoord] = useState<LatLng | null>(null);

  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [weight, setWeight] = useState('');
  const [volume, setVolume] = useState('');
  const [cargoTypeId, setCargoTypeId] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [phone, setPhone] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [destinationFieldKey, setDestinationFieldKey] = useState(0);

  useEffect(() => {
    dispatch(fetchCargoTypes());
  }, [dispatch]);

  useEffect(() => {
    let alive = true;
    let sub: Location.LocationSubscription | null = null;

    (async () => {
      const ok = await ensureLocationPermission();
      if (!ok) {
        if (alive) setPickup('Turn on location — pickup is always your GPS position');
        return;
      }

      try {
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (!alive) return;
        const ll = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
        setUserLL(ll);
        const label = await reverseGeocodeLabel(ll.latitude, ll.longitude);
        if (alive) setPickup(label);
      } catch {
        if (alive) setPickup('Could not read your location');
      }

      if (!alive) return;
      sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          distanceInterval: 40,
        },
        (pos) => {
          if (!alive) return;
          setUserLL({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        }
      );
    })();

    return () => {
      alive = false;
      sub?.remove();
    };
  }, []);

  useEffect(() => {
    setPickupCoord(userLL);
  }, [userLL]);

  const clearDestination = () => {
    setDropoff('');
    setDropoffCoord(null);
    setDestinationFieldKey((k) => k + 1);
  };

  useEffect(() => {
    Animated.spring(sheetHeight, {
      toValue: sheetExpanded ? SHEET_EXPANDED : SHEET_COLLAPSED,
      friction: 10,
      tension: 68,
      useNativeDriver: false,
    }).start();
  }, [sheetExpanded, sheetHeight]);

  const syncTab = (s: Step) => {
    setTab(s < 2 ? 'details' : 'receiver');
    setStep(s);
  };

  const onInnerTab = (m: 'details' | 'receiver') => {
    setTab(m);
    if (m === 'receiver') setStep(2);
    else setStep((s) => Math.min(s, 1) as Step);
  };

  const onMapPress = () => setSheetExpanded((e) => !e);

  const onMapLongPress = async (coord: LatLng) => {
    if (!isLatLngInEthiopia(coord)) {
      Alert.alert('Outside Ethiopia', 'Pick a point inside Ethiopia for delivery.');
      return;
    }
    setDropoffCoord(coord);
    const label = await reverseGeocodeLabel(coord.latitude, coord.longitude);
    setDropoff(label);
    setSheetExpanded(true);
  };

  const handleConfirmShipment = async () => {
    if (!accessToken) {
      Alert.alert('Sign in required', 'Please sign in from Profile to book a shipment.');
      return;
    }
    if (!pickupCoord || !dropoffCoord) {
      Alert.alert('Missing route', 'Wait for GPS pickup and set a destination (search or long-press).');
      return;
    }
    const w = parseFloat(weight.replace(',', '.'));
    const v = parseFloat(volume.replace(',', '.'));
    if (!Number.isFinite(w) || w <= 0) {
      Alert.alert('Weight', 'Enter a valid weight in kg.');
      return;
    }
    if (!Number.isFinite(v) || v <= 0) {
      Alert.alert('Volume', 'Enter a valid volume (m³).');
      return;
    }
    if (cargoTypeId == null) {
      Alert.alert('Cargo type', 'Select a cargo type.');
      return;
    }

    const descriptionParts = [
      notes.trim(),
      receiverName.trim() && `Receiver: ${receiverName.trim()}`,
      phone.trim() && `Tel: ${phone.trim()}`,
    ].filter(Boolean) as string[];
    const description = descriptionParts.length > 0 ? descriptionParts.join(' · ') : 'Shipment';

    try {
      setSubmitting(true);
      const shipment = await dispatch(
        createShipmentThunk({
          pickup_address: pickup.trim() || 'Pickup',
          dropoff_address: dropoff.trim() || 'Destination',
          pickup_lat: pickupCoord.latitude,
          pickup_lng: pickupCoord.longitude,
          dropoff_lat: dropoffCoord.latitude,
          dropoff_lng: dropoffCoord.longitude,
          weight: w,
          volume: v,
          cargo_type: cargoTypeId,
          description,
        })
      ).unwrap();
      setSuccessPrice(shipment.estimated_price);
      setSuccess(true);
    } catch (e) {
      Alert.alert('Could not create shipment', typeof e === 'string' ? e : 'Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const sheetPadBottom = insets.bottom ? Math.min(insets.bottom, 16) : 0;
  const cargoLoading = cargoStatus === 'loading';

  return (
    <View className="flex-1 bg-white">
      <View className="absolute inset-0">
        <ShipmentMap
          userLocation={userLL}
          pickup={pickupCoord}
          destination={dropoffCoord}
          onMapPress={onMapPress}
          onMapLongPress={onMapLongPress}
        />
      </View>

      <Animated.View
        className="absolute bottom-0 left-0 right-0 overflow-visible rounded-t-[22px] bg-white"
        style={{
          height: sheetHeight,
          paddingBottom: sheetPadBottom,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -6 },
          shadowOpacity: 0.12,
          shadowRadius: 16,
          elevation: 16,
        }}>
        <Pressable
          onPress={() => setSheetExpanded(true)}
          className="items-center px-4 pb-2 pt-2.5"
          accessibilityRole="button"
          accessibilityLabel={sheetExpanded ? 'Collapse form' : 'Expand form'}>
          <View className="mb-2 h-1.5 w-10 rounded-sm bg-slate-300" />
          <Text className="text-center text-xs leading-4 text-cargo-muted">
            {sheetExpanded
              ? 'Tap map to hide · Long-press in Ethiopia for destination'
              : 'Tap to expand · Pickup & cargo'}
          </Text>
        </Pressable>

        {sheetExpanded ? (
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            className="flex-1 overflow-visible"
            keyboardVerticalOffset={insets.bottom + 24}>
            <View className="flex-1 overflow-visible px-5">
              <DetailReceiverTabs mode={tab} onChange={onInnerTab} />
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}>
                {step === 0 && (
                  <StepLocation
                    pickupLabel={pickup}
                    dropoff={dropoff}
                    setDropoff={setDropoff}
                    setDropoffCoord={setDropoffCoord}
                    destinationFieldKey={destinationFieldKey}
                    onCancel={clearDestination}
                    onNext={() => syncTab(1)}
                  />
                )}
                {step === 1 && (
                  <StepCargo
                    weight={weight}
                    volume={volume}
                    notes={notes}
                    cargoTypes={cargoTypes}
                    cargoTypesLoading={cargoLoading}
                    cargoTypeId={cargoTypeId}
                    setWeight={setWeight}
                    setVolume={setVolume}
                    setNotes={setNotes}
                    setCargoTypeId={setCargoTypeId}
                    onNext={() => syncTab(2)}
                  />
                )}
                {step === 2 && (
                  <StepReceiver
                    phone={phone}
                    name={receiverName}
                    setPhone={setPhone}
                    setName={setReceiverName}
                    onConfirm={handleConfirmShipment}
                    submitting={submitting}
                  />
                )}
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        ) : null}
      </Animated.View>

      <SuccessModal
        visible={success}
        estimatedPrice={successPrice}
        onClose={() => {
          setSuccess(false);
          setSuccessPrice(null);
        }}
      />
    </View>
  );
}
