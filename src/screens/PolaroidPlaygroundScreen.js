import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import AgedPaperBackground from '../components/AgedPaperBackground';
import PolaroidFrame from '../components/PolaroidFrame';
import { PRESET_FRAME_COLORS } from '../utils/palettes';
import FlippableCard from '../components/FlippableCard';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function PolaroidPlaygroundScreen() {
  const [photos] = useState([
    { id: '1', uri: 'https://picsum.photos/400/400?1', color: PRESET_FRAME_COLORS.cream, format: 'classic' },
    { id: '2', uri: 'https://picsum.photos/600/400?2', color: PRESET_FRAME_COLORS.mint, format: 'wide' },
    { id: '3', uri: 'https://picsum.photos/300/450?3', color: PRESET_FRAME_COLORS.skyBlue, format: 'mini' },
  ]);

  return (
    <View style={styles.container}>
      <AgedPaperBackground width={SCREEN_WIDTH} height={SCREEN_HEIGHT} variant="creamy" />

      {photos.map((p, idx) => (
        <Draggable key={p.id}>
          <FlippableCard
            width={260}
            height={330}
            front={<PolaroidFrame uri={p.uri} width={260} frameColor={p.color} format={p.format} />}
            back={
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: '86%', height: '70%', backgroundColor: '#FAF7EF', borderRadius: 4, borderWidth: 1, borderColor: '#E2DFD8' }} />
              </View>
            }
          />
        </Draggable>
      ))}
    </View>
  );
}

function Draggable({ children }) {
  const tx = useSharedValue(Math.random() * 40 - 20 + 40);
  const ty = useSharedValue(Math.random() * 60 - 30 + 120);
  const r = useSharedValue(Math.random() * 10 - 5);

  const pan = Gesture.Pan()
    .onChange((e) => {
      tx.value += e.changeX;
      ty.value += e.changeY;
    })
    .onEnd(() => {});

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { rotateZ: `${r.value}deg` },
    ],
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.draggable, style]}>{children}</Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  draggable: { position: 'absolute' },
});