import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';

type Props = {
  canceling?: boolean;
  onCancel: () => void;
  liveTracking?: 'idle' | 'connecting' | 'active' | 'error';
};

export function FindingDriverSheet({ canceling, onCancel, liveTracking = 'idle' }: Props) {
  const floatY = useRef(new Animated.Value(0)).current;
  const tilt = useRef(new Animated.Value(0)).current;
  const lensA = useRef(new Animated.Value(1)).current;
  const lensB = useRef(new Animated.Value(1)).current;
  const bridge = useRef(new Animated.Value(1)).current;
  const sweep = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatY, {
          toValue: 1,
          duration: 1000,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(floatY, {
          toValue: 0,
          duration: 1000,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatY]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(tilt, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(tilt, {
          toValue: -1,
          duration: 950,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(tilt, {
          toValue: 0,
          duration: 700,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [tilt]);

  useEffect(() => {
    const pulse = () =>
      Animated.stagger(160, [
        Animated.sequence([
          Animated.spring(lensA, {
            toValue: 1.2,
            friction: 5,
            tension: 110,
            useNativeDriver: true,
          }),
          Animated.spring(lensA, {
            toValue: 1,
            friction: 6,
            tension: 90,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.spring(lensB, {
            toValue: 1.2,
            friction: 5,
            tension: 110,
            useNativeDriver: true,
          }),
          Animated.spring(lensB, {
            toValue: 1,
            friction: 6,
            tension: 90,
            useNativeDriver: true,
          }),
        ]),
      ]);

    const loop = Animated.loop(
      Animated.sequence([pulse(), Animated.delay(360), pulse(), Animated.delay(520)])
    );
    loop.start();
    return () => loop.stop();
  }, [lensA, lensB]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bridge, {
          toValue: 1.3,
          duration: 480,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(bridge, {
          toValue: 1,
          duration: 480,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(bridge, {
          toValue: 0.9,
          duration: 380,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(bridge, {
          toValue: 1,
          duration: 380,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [bridge]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(sweep, {
        toValue: 1,
        duration: 3400,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [sweep]);

  const translateY = floatY.interpolate({ inputRange: [0, 1], outputRange: [0, -12] });
  const rotate = tilt.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-6deg', '0deg', '6deg'],
  });
  const lensGlowA = sweep.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.4, 1, 0.4] });
  const lensGlowB = sweep.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.4, 1] });
  const bridgeScaleX = bridge;

  return (
    <View className="pb-0 pt-0">
      <View className="items-center px-1">
        <Animated.View
          style={{
            transform: [{ translateY }, { rotate }],
          }}
          className="relative mb-2 items-center">
          <View className="relative flex-row items-center justify-center py-0.5">
            <Animated.View
              style={{
                transform: [{ scale: lensA }],
                opacity: lensGlowA,
              }}>
              <View
                className="relative h-[52px] w-[52px] rounded-full border-[3px] border-cargo-red bg-white"
                style={{
                  shadowColor: '#dc2626',
                  shadowOffset: { width: 0, height: 3 },
                  shadowOpacity: 0.2,
                  shadowRadius: 6,
                  elevation: 5,
                }}>
                <View className="absolute inset-2 rounded-full bg-cargo-red/10" />
              </View>
            </Animated.View>

            <Animated.View
              style={{
                transform: [{ scaleX: bridgeScaleX }],
                marginHorizontal: 5,
              }}
              className="h-2 w-6 self-center rounded-full bg-cargo-red/50"
            />

            <Animated.View
              style={{
                transform: [{ scale: lensB }],
                opacity: lensGlowB,
              }}>
              <View
                className="relative h-[52px] w-[52px] rounded-full border-[3px] border-cargo-red bg-white"
                style={{
                  shadowColor: '#dc2626',
                  shadowOffset: { width: 0, height: 3 },
                  shadowOpacity: 0.2,
                  shadowRadius: 6,
                  elevation: 5,
                }}>
                <View className="absolute inset-2 rounded-full bg-cargo-red/10" />
              </View>
            </Animated.View>

            {/* Car icon sweeps left → right across the binoculars */}
            <Animated.View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: '50%',
                marginTop: -13,
                opacity: sweep.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.35, 1, 0.35] }),
                transform: [
                  {
                    translateX: sweep.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-82, 82],
                    }),
                  },
                ],
              }}>
              <Ionicons name="car" size={26} color="#dc2626" />
            </Animated.View>
          </View>
        </Animated.View>

        <Text className="mb-1 text-center text-lg font-bold text-cargo-ink">Finding a driver</Text>
        <Text className="max-w-[300px] text-center text-sm leading-5 text-cargo-muted">
          We’re scanning nearby drivers for your shipment — hang tight.
        </Text>
        {liveTracking === 'connecting' ? (
          <Text className="mt-2 text-center text-xs font-medium text-cargo-muted">Connecting to live updates…</Text>
        ) : liveTracking === 'active' ? (
          <Text className="mt-2 text-center text-xs font-medium text-emerald-700">Live tracking connected</Text>
        ) : liveTracking === 'error' ? (
          <Text className="mt-2 text-center text-xs font-medium text-amber-800">
            Live updates unavailable — map still shows nearby drivers
          </Text>
        ) : null}
      </View>

      <Pressable
        onPress={onCancel}
        disabled={canceling}
        className={`mt-14 items-center justify-center rounded-2xl py-3.5  ${canceling ? 'bg-slate-300' : 'bg-cargo-red'}`}
        accessibilityRole="button"
        accessibilityLabel="Cancel shipment">
        <Text className="text-center text-[15px] font-bold text-white">
          {canceling ? 'Cancelling…' : 'Cancel shipment'}
        </Text>
      </Pressable>
    </View>
  );
}
