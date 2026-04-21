import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DetailReceiverTabs } from '@/components/cargo/detail-receiver-tabs';
import { FindingDriverSheet } from '@/components/cargo/finding-driver-sheet';
import { ShipmentMap } from '@/components/cargo/shipment-map';
import { StepCargo } from '@/features/shipment/steps/step-cargo';
import { StepLocation } from '@/features/shipment/steps/step-location';
import { StepReceiver } from '@/features/shipment/steps/step-receiver';
import { StepSummary } from '@/features/shipment/steps/step-summary';
import {
  cancelShipmentThunk,
  createShipmentThunk,
  fetchCargoTypes,
} from '@/features/shipment/store/shipment-slice';
import type { Shipment } from '@/features/shipment/api/types';
import { useShipmentTracking } from '@/features/shipment/hooks/use-shipment-tracking';
import { isLatLngInEthiopia } from '@/lib/ethiopia';
import { ensureLocationPermission, reverseGeocodeLabel, type LatLng } from '@/lib/geo';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

type Step = 0 | 1 | 2 | 3;

const SCREEN_H = Dimensions.get('window').height;
const SHEET_EXPANDED = Math.round(SCREEN_H * 0.58);
const SHEET_COLLAPSED = 88;
const SHEET_FINDING_DRIVER_BASE = Math.round(SCREEN_H * 0.38);
const MIN_MAP_STRIP = Math.round(Math.max(96, SCREEN_H * 0.14));

export function ShipmentHome() {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const accessToken = useAppSelector((s) => s.auth.accessToken);
  const { cargoTypes, cargoStatus } = useAppSelector((s) => s.shipment);

  const [step, setStep] = useState<Step>(0);
  const [tab, setTab] = useState<'details' | 'receiver' | 'summary'>('details');
  const [phase, setPhase] = useState<'form' | 'finding_driver'>('form');
  const [activeShipmentId, setActiveShipmentId] = useState<number | null>(null);
  const [cancelingShipment, setCancelingShipment] = useState(false);
  const [summaryKey, setSummaryKey] = useState(0);
  const [summaryStatus, setSummaryStatus] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [createdShipment, setCreatedShipment] = useState<Shipment | null>(null);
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
  const [pickupFieldKey, setPickupFieldKey] = useState(0);
  /** When false, `pickupCoord` tracks live `userLL`; when true, user chose another place or is editing. */
  const [pickupManual, setPickupManual] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    dispatch(fetchCargoTypes());
  }, [dispatch]);

  useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => setKeyboardHeight(e.endCoordinates.height)
    );
    const hide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardHeight(0)
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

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
          distanceInterval: 80,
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
    if (!pickupManual) {
      setPickupCoord(userLL);
    }
  }, [userLL, pickupManual]);

  const resetPickupToGps = useCallback(async () => {
    setPickupManual(false);
    setPickupFieldKey((k) => k + 1);
    if (!userLL) {
      setPickup('Waiting for GPS…');
      setPickupCoord(null);
      return;
    }
    setPickupCoord(userLL);
    try {
      const label = await reverseGeocodeLabel(userLL.latitude, userLL.longitude);
      setPickup(label);
    } catch {
      setPickup('Current location');
    }
  }, [userLL]);

  const clearDestination = () => {
    setDropoff('');
    setDropoffCoord(null);
    setDestinationFieldKey((k) => k + 1);
  };

  const clearAllForm = () => {
    clearDestination();
    setPickupManual(false);
    setPickupFieldKey((k) => k + 1);
    setWeight('');
    setVolume('');
    setNotes('');
    setCargoTypeId(null);
    setPhone('');
    setReceiverName('');
    setStep(0);
    setTab('details');
    setSummaryKey(0);
    setSummaryStatus('idle');
    setSummaryError(null);
    setCreatedShipment(null);
    setSheetExpanded(true);
    setPhase('form');
    setActiveShipmentId(null);
    if (userLL) {
      void (async () => {
        setPickupCoord(userLL);
        try {
          const label = await reverseGeocodeLabel(userLL.latitude, userLL.longitude);
          setPickup(label);
        } catch {
          setPickup('Current location');
        }
      })();
    } else {
      setPickup('');
      setPickupCoord(null);
    }
  };

  const goToReceiver = () => {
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
    syncTab(2);
  };

  const goToSummary = () => {
    if (!phone.trim()) {
      Alert.alert('Receiver phone', 'Enter a phone number.');
      return;
    }
    if (!receiverName.trim()) {
      Alert.alert('Receiver name', 'Enter the receiver name.');
      return;
    }
    setSummaryKey((k) => k + 1);
    syncTab(3);
  };

  useEffect(() => {
    if (step !== 3) {
      setSummaryStatus('idle');
      setSummaryError(null);
      setCreatedShipment(null);
      return;
    }

    let cancelled = false;

    const run = async () => {
      if (!accessToken) {
        setSummaryError('Sign in from Profile to book a shipment.');
        setSummaryStatus('error');
        return;
      }
      if (!pickupCoord || !dropoffCoord) {
        setSummaryError('Missing pickup or destination.');
        setSummaryStatus('error');
        return;
      }
      const w = parseFloat(weight.replace(',', '.'));
      const v = parseFloat(volume.replace(',', '.'));
      if (!Number.isFinite(w) || w <= 0) {
        setSummaryError('Enter a valid weight in kg.');
        setSummaryStatus('error');
        return;
      }
      if (!Number.isFinite(v) || v <= 0) {
        setSummaryError('Enter a valid volume (m³).');
        setSummaryStatus('error');
        return;
      }
      if (cargoTypeId == null) {
        setSummaryError('Select a cargo type.');
        setSummaryStatus('error');
        return;
      }

      const descriptionParts = [
        notes.trim(),
        receiverName.trim() && `Receiver: ${receiverName.trim()}`,
        phone.trim() && `Tel: ${phone.trim()}`,
      ].filter(Boolean) as string[];
      const description = descriptionParts.length > 0 ? descriptionParts.join(' · ') : 'Shipment';

      setSummaryStatus('loading');
      setSummaryError(null);
      setCreatedShipment(null);

      try {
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
        if (!cancelled) {
          setCreatedShipment(shipment);
          setSummaryStatus('success');
        }
      } catch (e) {
        if (!cancelled) {
          setSummaryError(typeof e === 'string' ? e : 'Could not create shipment.');
          setSummaryStatus('error');
        }
      }
    };

    run();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- create only when entering Summary (step 3) or retry (summaryKey); snapshot form from that render
  }, [step, summaryKey, dispatch, accessToken]);

  const sheetFindingHeight = SHEET_FINDING_DRIVER_BASE + Math.min(insets.bottom, 20);

  useEffect(() => {
    const K = keyboardHeight;
    const fullBleedToBottom = SCREEN_H - MIN_MAP_STRIP;

    let target: number;
    if (phase === 'finding_driver') {
      target = sheetFindingHeight;
    } else if (sheetExpanded && K > 0) {
      target = fullBleedToBottom;
    } else if (sheetExpanded) {
      target = SHEET_EXPANDED;
    } else {
      target = SHEET_COLLAPSED;
    }

    Animated.spring(sheetHeight, {
      toValue: target,
      friction: 10,
      tension: 68,
      useNativeDriver: false,
    }).start();
  }, [phase, sheetExpanded, keyboardHeight, sheetHeight, sheetFindingHeight, insets.bottom]);

  const syncTab = (s: Step) => {
    if (s < 2) setTab('details');
    else if (s === 2) setTab('receiver');
    else setTab('summary');
    setStep(s);
  };

  const goFromLocationStep = () => {
    if (!pickupCoord || !isLatLngInEthiopia(pickupCoord)) {
      Alert.alert(
        'Pickup',
        'Select a pickup from the Google suggestions list, or tap “Use current GPS location”.'
      );
      return;
    }
    if (!dropoff.trim() || !dropoffCoord || !isLatLngInEthiopia(dropoffCoord)) {
      Alert.alert('Destination', 'Search and select a destination in Ethiopia.');
      return;
    }
    syncTab(1);
  };

  const onInnerTab = (m: 'details' | 'receiver' | 'summary') => {
    if (phase === 'finding_driver') return;
    if (m === 'details') {
      setTab('details');
      setStep((s) => Math.min(s, 1) as Step);
      return;
    }
    if (m === 'receiver') {
      setTab('receiver');
      setStep(2);
      return;
    }
    if (!phone.trim()) {
      Alert.alert('Receiver', 'Enter the receiver phone number first.');
      return;
    }
    if (!receiverName.trim()) {
      Alert.alert('Receiver', 'Enter the receiver name first.');
      return;
    }
    if (step === 3) return;
    setSummaryKey((k) => k + 1);
    setTab('summary');
    setStep(3);
  };

  const handleSummaryContinue = () => {
    if (!createdShipment) return;
    setActiveShipmentId(createdShipment.id);
    setPhase('finding_driver');
  };

  const handleCancelFindingDriver = () => {
    if (activeShipmentId == null || cancelingShipment) return;
    Alert.alert('Cancel this shipment?', 'We will cancel your booking and you can start a new one.', [
      { text: 'Keep searching', style: 'cancel' },
      {
        text: 'Cancel shipment',
        style: 'destructive',
        onPress: async () => {
          try {
            setCancelingShipment(true);
            await dispatch(cancelShipmentThunk(activeShipmentId)).unwrap();
            clearAllForm();
          } catch (e) {
            Alert.alert('Could not cancel', typeof e === 'string' ? e : 'Try again.');
          } finally {
            setCancelingShipment(false);
          }
        },
      },
    ]);
  };

  const handleSummaryRetry = () => {
    setSummaryKey((k) => k + 1);
  };

  const onMapPress = () => {
    if (phase === 'finding_driver') return;
    setSheetExpanded((e) => !e);
  };

  const onMapLongPress = async (coord: LatLng) => {
    if (phase === 'finding_driver') return;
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
  const scrollBottomPad = keyboardHeight + sheetPadBottom + 32;
  const cargoLoading = cargoStatus === 'loading';
  const cargoTypeName =
    cargoTypeId != null ? (cargoTypes.find((c) => c.id === cargoTypeId)?.name ?? null) : null;

  const trackingEnabled = phase === 'finding_driver' && activeShipmentId != null;
  const { connection: trackingConnection, lastPosition: trackedDriverPosition } = useShipmentTracking({
    shipmentId: activeShipmentId,
    accessToken,
    enabled: Boolean(trackingEnabled && accessToken),
  });

  const liveTrackingUi =
    trackingConnection === 'open'
      ? ('active' as const)
      : trackingConnection === 'connecting'
        ? ('connecting' as const)
        : trackingConnection === 'error'
          ? ('error' as const)
          : ('idle' as const);

  return (
    <View className="flex-1 bg-white">
      <View className="absolute inset-0">
        <ShipmentMap
          userLocation={userLL}
          pickup={pickupCoord}
          destination={dropoffCoord}
          accessToken={accessToken}
          trackedDriver={trackedDriverPosition}
          onMapPress={onMapPress}
          onMapLongPress={onMapLongPress}
          findingDriverMode={phase === 'finding_driver'}
        />
      </View>

      <Animated.View
        className="absolute bottom-0 left-0 right-0 overflow-visible rounded-t-[22px] bg-white"
        style={{
          height: sheetHeight,
          width: '100%',
          alignSelf: 'stretch',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -6 },
          shadowOpacity: 0.12,
          shadowRadius: 16,
          elevation: 16,
        }}>
        <View className="relative items-center px-4 pb-2 pt-2.5">
          {phase !== 'finding_driver' ? (
            <Pressable
              onPress={clearAllForm}
              hitSlop={10}
              className="absolute right-3 top-2 z-10 rounded-full bg-slate-100 p-1.5"
              accessibilityRole="button"
              accessibilityLabel="Clear all fields">
              <Ionicons name="close" size={22} color="#64748b" />
            </Pressable>
          ) : null}
          {phase === 'finding_driver' ? (
            <View className="items-center pb-1">
              <View className="mb-2 h-1.5 w-10 rounded-sm bg-slate-300" />
              <Text className="text-center text-xs font-semibold uppercase tracking-wide text-cargo-muted">
                Live tracking
              </Text>
            </View>
          ) : (
            <Pressable
              onPress={() => setSheetExpanded(true)}
              className="items-center"
              accessibilityRole="button"
              accessibilityLabel={sheetExpanded ? 'Collapse form' : 'Expand form'}>
              <View className="mb-2 h-1.5 w-10 rounded-sm bg-slate-300" />
              <Text className="text-center text-xs leading-4 text-cargo-muted">
                {sheetExpanded
                  ? 'Tap map to hide · Long-press in Ethiopia for destination'
                  : 'Tap to expand · Pickup & cargo'}
              </Text>
            </Pressable>
          )}
        </View>

        {phase === 'finding_driver' ? (
          <View className="min-h-0 flex-1 px-5 pb-2">
            <FindingDriverSheet
              canceling={cancelingShipment}
              onCancel={handleCancelFindingDriver}
              liveTracking={liveTrackingUi}
            />
          </View>
        ) : sheetExpanded ? (
          <View className="min-h-0 flex-1">
            <View className="min-h-0 flex-1 px-5">
              <DetailReceiverTabs mode={tab} onChange={onInnerTab} />
              <ScrollView
                style={{ flex: 1 }}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="interactive"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                  paddingBottom: scrollBottomPad,
                  flexGrow: 1,
                }}>
                {step === 0 && (
                  <StepLocation
                    pickup={pickup}
                    setPickup={setPickup}
                    setPickupCoord={setPickupCoord}
                    setPickupManual={setPickupManual}
                    onResetPickupToGps={resetPickupToGps}
                    userLL={userLL}
                    pickupFieldKey={pickupFieldKey}
                    dropoff={dropoff}
                    setDropoff={setDropoff}
                    setDropoffCoord={setDropoffCoord}
                    destinationFieldKey={destinationFieldKey}
                    onCancel={clearDestination}
                    onNext={goFromLocationStep}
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
                    onNext={goToReceiver}
                  />
                )}
                {step === 2 && (
                  <StepReceiver
                    phone={phone}
                    name={receiverName}
                    setPhone={setPhone}
                    setName={setReceiverName}
                    onProceedToSummary={goToSummary}
                  />
                )}
                {step === 3 && (
                  <StepSummary
                    status={summaryStatus === 'idle' ? 'loading' : summaryStatus}
                    errorMessage={summaryError}
                    shipment={createdShipment}
                    pickupLabel={pickup}
                    dropoffLabel={dropoff}
                    weightKg={weight}
                    volumeM3={volume}
                    cargoTypeName={cargoTypeName}
                    notes={notes}
                    receiverName={receiverName}
                    receiverPhone={phone}
                    onRetry={handleSummaryRetry}
                    onContinue={handleSummaryContinue}
                  />
                )}
              </ScrollView>
            </View>
          </View>
        ) : null}
      </Animated.View>
    </View>
  );
}
