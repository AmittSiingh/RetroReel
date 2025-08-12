import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path, G } from 'react-native-svg';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

function Heart({ color = '#E11D48' }) {
  return (
    <Path
      d="M12 21s-6.716-4.42-9.364-7.07C.985 12.278 0 10.657 0 8.828 0 6 2 4 4.5 4 6 4 7.5 5 8 6c.5-1 2-2 3.5-2C14 4 16 6 16 8.828c0 1.829-.985 3.45-2.636 5.102C18.716 16.58 12 21 12 21z"
      fill={color}
      scale={1.2}
      origin="12,12"
    />
  );
}

function Arrow({ color = '#111827' }) {
  return (
    <Path d="M2 12h12m0 0l-4-4m4 4l-4 4" stroke={color} strokeWidth={2} fill="none" />
  );
}

const STICKER_TYPES = {
  heart: Heart,
  arrow: Arrow,
  dot: ({ color = '#111827' }) => <Circle cx={12} cy={12} r={4} fill={color} />,
};

export default function StickerPicker({
  initialStickers = [], // [{type:'heart', x, y, color, scale}]
  onChange,
  width = 200,
  height = 200,
}) {
  const [stickers, setStickers] = useState(initialStickers);

  const updateSticker = (index, updater) => {
    setStickers((prev) => {
      const next = [...prev];
      next[index] = updater(next[index]);
      onChange && onChange(next);
      return next;
    });
  };

  return (
    <View>
      <Svg width={width} height={height}>
        {stickers.map((s, i) => {
          const Drag = Gesture.Pan().onUpdate((e) =>
            updateSticker(i, (cur) => ({ ...cur, x: (cur.x || 0) + e.changeX, y: (cur.y || 0) + e.changeY }))
          );
          const Comp = STICKER_TYPES[s.type] || STICKER_TYPES.dot;
          return (
            <GestureDetector key={i} gesture={Drag}>
              <G x={s.x || 0} y={s.y || 0} scale={s.scale || 1}>
                <Comp color={s.color} />
              </G>
            </GestureDetector>
          );
        })}
      </Svg>
    </View>
  );
}