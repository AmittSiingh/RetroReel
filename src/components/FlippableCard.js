import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

export default function FlippableCard({ width, height, front, back }) {
  const flipped = useSharedValue(0); // 0 front, 1 back

  const doubleTap = useMemo(
    () =>
      Gesture.Tap()
        .numberOfTaps(2)
        .onEnd(() => {
          flipped.value = withSpring(flipped.value === 0 ? 1 : 0, { damping: 12, stiffness: 140 });
        }),
    []
  );

  const frontStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 800 },
      { rotateY: `${flipped.value * 180}deg` },
    ],
    backfaceVisibility: 'hidden',
  }));

  const backStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 800 },
      { rotateY: `${180 + flipped.value * 180}deg` },
    ],
    backfaceVisibility: 'hidden',
    position: 'absolute',
    top: 0,
    left: 0,
  }));

  return (
    <GestureDetector gesture={doubleTap}>
      <View style={[styles.container, { width, height }]}>        
        <Animated.View style={[frontStyle, { width, height }]}>{front}</Animated.View>
        <Animated.View style={[backStyle, { width, height }]}>{back}</Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: { position: 'relative' },
});