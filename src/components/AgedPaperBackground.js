import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import Svg, { Defs, Rect, Filter, FeTurbulence, FeColorMatrix, FeComponentTransfer, FeFuncA, FeBlend, FeGaussianBlur, Circle, Path, LinearGradient, Stop } from 'react-native-svg';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Audio } from 'expo-av';
import { colors, zIndex } from '../styles/theme';

const AnimatedView = Animated.createAnimatedComponent(View);

function PaperTexture({ variant = 'creamy', width, height }) {
  const baseColor = {
    creamy: colors.paper.creamy,
    kraft: colors.paper.kraft,
    notebook: colors.paper.notebook,
  }[variant] || colors.paper.creamy;

  return (
    <Svg width={width} height={height}>
      <Defs>
        <Filter id="grain" x="-10%" y="-10%" width="120%" height="120%">
          <FeTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch" />
          <FeColorMatrix type="saturate" values="0" />
          <FeComponentTransfer>
            <FeFuncA type="linear" slope="0.06" />
          </FeComponentTransfer>
        </Filter>
        <LinearGradient id="edgeVignette" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopOpacity="0.06" stopColor="#000" />
          <Stop offset="1" stopOpacity="0.08" stopColor="#000" />
        </LinearGradient>
      </Defs>

      <Rect width={width} height={height} fill={baseColor} />
      <Rect width={width} height={height} filter="url(#grain)" />

      {/* Frayed edges via blurred path */}
      <Rect width={width} height={height} fill="url(#edgeVignette)" />

      {/* Coffee rings */}
      <Circle cx={width * 0.78} cy={height * 0.22} r={width * 0.12} stroke="#7a5c3d" strokeOpacity={0.2} strokeWidth={width * 0.01} fill="none" />
      <Circle cx={width * 0.18} cy={height * 0.7} r={width * 0.07} stroke="#7a5c3d" strokeOpacity={0.12} strokeWidth={width * 0.008} fill="none" />

      {/* Foxing speckles */}
      {[...Array(60)].map((_, i) => (
        <Circle key={i} cx={(i * 53) % width} cy={(i * 97) % height} r={(i % 3) + 0.5} fill="#6B4F2A" opacity={0.05 + (i % 5) * 0.01} />
      ))}

      {/* Faded center crease */}
      <Path d={`M ${width / 2} 0 L ${width / 2} ${height}`} stroke="#000" strokeOpacity={0.06} strokeWidth={1} />
    </Svg>
  );
}

export default function AgedPaperBackground({
  variant = 'creamy',
  width = 360,
  height = 640,
  enableFlip = true,
  onFlip,
}) {
  const progress = useSharedValue(0);

  const flip = useMemo(
    () =>
      Gesture.Tap().onEnd(() => {
        if (!enableFlip) return;
        progress.value = withSpring(progress.value === 0 ? 1 : 0, { damping: 12, stiffness: 120 });
        onFlip && onFlip(progress.value === 0 ? 1 : 0);
      }),
    [enableFlip, onFlip]
  );

  useEffect(() => {
    let sound;
    (async () => {
      try {
        sound = new Audio.Sound();
        await sound.loadAsync(require('../../assets/sounds/page-rustle.mp3'));
      } catch (_) {}
    })();
    return () => {
      sound && sound.unloadAsync();
    };
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const rotate = interpolate(progress.value, [0, 1], [0, -4]);
    return { transform: [{ rotateZ: `${rotate}deg` }] };
  });

  return (
    <GestureDetector gesture={flip}>
      <AnimatedView style={[styles.container, animatedStyle]}>
        <PaperTexture variant={variant} width={width} height={height} />
      </AnimatedView>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    zIndex: zIndex.background,
  },
});