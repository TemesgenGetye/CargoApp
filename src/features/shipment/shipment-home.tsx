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
import { isLatLngInEthiopia } from '@/lib/ethiopia';
import { ensureLocationPermission, reverseGeocodeLabel, type LatLng } from '@/lib/geo';
import { StepCargo } from '@/features/shipment/steps/step-cargo';
import { StepLocation } from '@/features/shipment/steps/step-location';
import { StepReceiver } from '@/features/shipment/steps/step-receiver';

type Step = 0 | 1 | 2;

const SCREEN_H = Dimensions.get('window').height;
const SHEET_EXPANDED = Math.round(SCREEN_H * 0.58);
const SHEET_COLLAPSED = 88;

export function ShipmentHome() {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<Step>(0);
  const [tab, setTab] = useState<'details' | 'receiver'>('details');
  const [success, setSuccess] = useState(false);
  const [sheetExpanded, setSheetExpanded] = useState(true);
  const sheetHeight = useRef(new Animated.Value(SHEET_EXPANDED)).current;

  const [userLL, setUserLL] = useState<LatLng | null>(null);
  const [pickupCoord, setPickupCoord] = useState<LatLng | null>(null);
  const [dropoffCoord, setDropoffCoord] = useState<LatLng | null>(null);

  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [weight, setWeight] = useState('');
  const [cargoType, setCargoType] = useState('');
  const [notes, setNotes] = useState('');
  const [phone, setPhone] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [destinationFieldKey, setDestinationFieldKey] = useState(0);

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

  const sheetPadBottom = insets.bottom ? Math.min(insets.bottom, 16) : 0;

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
                    type={cargoType}
                    notes={notes}
                    setWeight={setWeight}
                    setType={setCargoType}
                    setNotes={setNotes}
                    onNext={() => syncTab(2)}
                  />
                )}
                {step === 2 && (
                  <StepReceiver
                    phone={phone}
                    name={receiverName}
                    setPhone={setPhone}
                    setName={setReceiverName}
                    onConfirm={() => setSuccess(true)}
                  />
                )}
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        ) : null}
      </Animated.View>

      <SuccessModal visible={success} onClose={() => setSuccess(false)} />
    </View>
  );
}
