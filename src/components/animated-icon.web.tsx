import { Image } from 'expo-image';
import { View } from 'react-native';
import Animated, { Keyframe, Easing } from 'react-native-reanimated';

import classes from './animated-icon.module.css';

const DURATION = 300;

const glowSize = { width: 201, height: 201, position: 'absolute' as const };
const imageSize = { position: 'absolute' as const, width: 76, height: 71 };
const backgroundBox = { width: 128, height: 128, position: 'absolute' as const };

export function AnimatedSplashOverlay() {
  return null;
}

const keyframe = new Keyframe({
  0: {
    transform: [{ scale: 0 }],
  },
  60: {
    transform: [{ scale: 1.2 }],
    easing: Easing.elastic(1.2),
  },
  100: {
    transform: [{ scale: 1 }],
    easing: Easing.elastic(1.2),
  },
});

const logoKeyframe = new Keyframe({
  0: {
    opacity: 0,
  },
  60: {
    transform: [{ scale: 1.2 }],
    opacity: 0,
    easing: Easing.elastic(1.2),
  },
  100: {
    transform: [{ scale: 1 }],
    opacity: 1,
    easing: Easing.elastic(1.2),
  },
});

const glowKeyframe = new Keyframe({
  0: {
    transform: [{ rotateZ: '-180deg' }, { scale: 0.8 }],
    opacity: 0,
  },
  [DURATION / 1000]: {
    transform: [{ rotateZ: '0deg' }, { scale: 1 }],
    opacity: 1,
    easing: Easing.elastic(0.7),
  },
  100: {
    transform: [{ rotateZ: '7200deg' }],
  },
});

export function AnimatedIcon() {
  return (
    <View className="h-32 w-32 items-center justify-center">
      <Animated.View entering={glowKeyframe.duration(60 * 1000 * 4)} style={glowSize}>
        <Image style={glowSize} source={require('@/assets/images/logo-glow.png')} />
      </Animated.View>

      <Animated.View style={backgroundBox} entering={keyframe.duration(DURATION)}>
        <div className={classes.expoLogoBackground} />
      </Animated.View>

      <Animated.View
        className="items-center justify-center"
        style={imageSize}
        entering={logoKeyframe.duration(DURATION)}>
        <Image style={imageSize} source={require('@/assets/images/expo-logo.png')} />
      </Animated.View>
    </View>
  );
}
