import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Image, Text, StyleSheet, Pressable } from 'react-native';
import Svg, { Rect, Defs, LinearGradient, Stop, Filter, FeTurbulence, FeComponentTransfer, FeFuncA, FeGaussianBlur, Mask, Path } from 'react-native-svg';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Accelerometer } from 'expo-sensors';
import { Audio } from 'expo-av';
import HandwritingCanvas from './HandwritingCanvas';
import StickerPicker from './StickerPicker';
import { DEVELOP_SPEEDS, SHAKE_THRESHOLD } from '../utils/animationPresets';
import { PRESET_FRAME_COLORS } from '../utils/palettes';
import { spacing, zIndex } from '../styles/theme';
import WearAndTearOverlay from './WearAndTearOverlay';

const FORMAT_MAP = {
  classic: { aspect: 1, borderTop: 14, borderSides: 14, borderBottom: 52 },
  wide: { aspect: 3 / 2, borderTop: 12, borderSides: 12, borderBottom: 42 },
  mini: { aspect: 62 / 86, borderTop: 8, borderSides: 8, borderBottom: 28 },
  borderless: { aspect: 4 / 3, borderTop: 6, borderSides: 6, borderBottom: 6 },
};

const AnimatedView = Animated.createAnimatedComponent(View);

export default function PolaroidFrame({
  uri,
  width = 260,
  format = 'classic',
  frameColor = PRESET_FRAME_COLORS.white,
  speed = 'normal',
  enableShakeToDevelop = true,
  enableTiltShine = true,
  showHandwriting = true,
  handwritingInk = '#1B1B1B',
  handwritingWidth = 2,
  stickers = [],
  onChangeStickers,
  sound = true,
  wearIntensity = 0.35,
  showBack = false,
  backContent,
}) {
  const fmt = FORMAT_MAP[format] || FORMAT_MAP.classic;
  const photoWidth = width - fmt.borderSides * 2;
  const photoHeight = photoWidth / fmt.aspect;
  const height = photoHeight + fmt.borderTop + fmt.borderBottom;

  const reveal = useSharedValue(0);
  const [click, setClick] = useState(null);
  const [whirr, setWhirr] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!sound) return;
      try {
        const clickS = new Audio.Sound();
        const whirrS = new Audio.Sound();
        await clickS.loadAsync(require('../../assets/sounds/click.mp3'));
        await whirrS.loadAsync(require('../../assets/sounds/whirr.mp3'));
        if (mounted) {
          setClick(clickS);
          setWhirr(whirrS);
        }
      } catch (_) {}
    })();
    return () => {
      setClick(null);
      setWhirr(null);
    };
  }, [sound]);

  const startDevelop = async () => {
    if (sound && click && whirr) {
      try {
        await click.replayAsync();
        await whirr.replayAsync();
      } catch (_) {}
    }
    reveal.value = withTiming(1, { duration: DEVELOP_SPEEDS[speed] || DEVELOP_SPEEDS.normal, easing: Easing.out(Easing.cubic) });
  };

  useEffect(() => {
    startDevelop();
  }, [uri, speed]);

  useEffect(() => {
    let subscription;
    let last = { x: 0, y: 0, z: 0 };
    let lastTime = Date.now();
    Accelerometer.setUpdateInterval(80);
    subscription = Accelerometer.addListener(({ x, y, z }) => {
      const now = Date.now();
      const dt = now - lastTime;
      lastTime = now;
      const dx = x - last.x;
      const dy = y - last.y;
      const dz = z - last.z;
      last = { x, y, z };
      const g = Math.sqrt(dx * dx + dy * dy + dz * dz) / (dt / 1000);
      if (enableShakeToDevelop && g > SHAKE_THRESHOLD) {
        reveal.value = Math.min(1, reveal.value + 0.06);
      }
      if (enableTiltShine) {
        // Map tilt (x,y) to slight shine translation
        const scale = 8;
        tiltX.value = x * scale;
        tiltY.value = -y * scale;
      }
    });
    return () => subscription && subscription.remove();
  }, [enableShakeToDevelop, enableTiltShine]);

  const tiltX = useSharedValue(0);
  const tiltY = useSharedValue(0);

  const shineStyle = useAnimatedStyle(() => {
    const opacity = enableTiltShine ? 0.08 + reveal.value * 0.1 : 0.0;
    return { opacity, transform: [{ translateX: tiltX.value }, { translateY: tiltY.value }] };
  }, [enableTiltShine]);

  const revealStyle = useAnimatedStyle(() => ({ opacity: reveal.value }));

  return (
    <View style={{ width, height }}>
      <View style={[styles.frame, { backgroundColor: frameColor, width, height }]}>        
        <View style={{ width: photoWidth, height: photoHeight, overflow: 'hidden' }}>
          <AnimatedView style={[StyleSheet.absoluteFill, { backgroundColor: '#e6e6e6' }, revealStyle]}>
            {!!uri && <Image source={{ uri }} style={{ width: photoWidth, height: photoHeight }} resizeMode="cover" />}
          </AnimatedView>

          {/* Paper grain over the photo for realism */}
          <Svg width={photoWidth} height={photoHeight} style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <Filter id="grain" x="-10%" y="-10%" width="120%" height="120%">
                <FeTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" />
                <FeComponentTransfer>
                  <FeFuncA type="linear" slope="0.06" />
                </FeComponentTransfer>
              </Filter>
              <LinearGradient id="shine" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#fff" stopOpacity="0.0" />
                <Stop offset="0.5" stopColor="#fff" stopOpacity="0.15" />
                <Stop offset="1" stopColor="#fff" stopOpacity="0.0" />
              </LinearGradient>
            </Defs>
            <Rect width={photoWidth} height={photoHeight} filter="url(#grain)" />
            <AnimatedView style={[StyleSheet.absoluteFill, shineStyle]}>
              <Svg width={photoWidth} height={photoHeight}>
                <Rect width={photoWidth} height={photoHeight} fill="url(#shine)" />
              </Svg>
            </AnimatedView>
          </Svg>
          <WearAndTearOverlay width={photoWidth} height={photoHeight} intensity={wearIntensity} />
        </View>

        {/* Handwriting area */}
        {showHandwriting && (
          <HandwritingCanvas
            width={photoWidth}
            height={fmt.borderBottom - spacing(1)}
            strokeColor={handwritingInk}
            strokeWidth={handwritingWidth}
            style={{ position: 'absolute', left: fmt.borderSides, top: photoHeight + fmt.borderTop + spacing(0.5) }}
          />
        )}

        {/* Stickers on top */}
        <View style={{ position: 'absolute', left: fmt.borderSides, top: fmt.borderTop, zIndex: zIndex.overlays }}>
          <StickerPicker width={photoWidth} height={photoHeight} initialStickers={stickers} onChange={onChangeStickers} />
        </View>

        {/* Optional backside content (notes) */}
        {showBack && (
          <View style={{ position: 'absolute', left: 0, top: 0, width, height, alignItems: 'center', justifyContent: 'center' }}>
            {backContent}
          </View>
        )}
      </View>

      {/* Start/Replay button overlay */}
      <Pressable onPress={startDevelop} style={styles.replay} hitSlop={8} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: 6,
    paddingTop: 0,
    paddingBottom: 0,
    paddingLeft: 0,
    paddingRight: 0,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  replay: {
    position: 'absolute',
    right: spacing(1),
    top: spacing(1),
    width: spacing(2),
    height: spacing(2),
  },
});