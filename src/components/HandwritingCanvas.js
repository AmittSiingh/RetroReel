import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

function catmullRom2bezier(points) {
  if (points.length < 2) return '';
  if (points.length === 2) {
    const [p0, p1] = points;
    return `M ${p0.x},${p0.y} L ${p1.x},${p1.y}`;
  }
  const result = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;

    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;

    if (i === 0) {
      result.push(`M ${p1.x},${p1.y}`);
    }
    result.push(`C ${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`);
  }
  return result.join(' ');
}

export default function HandwritingCanvas({
  width,
  height,
  strokeColor = '#1B1B1B',
  strokeWidth = 2,
  onChangeStrokes,
  enabled = true,
  style,
}) {
  const [strokes, setStrokes] = useState([]);
  const current = useRef([]);

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .onBegin((e) => {
          if (!enabled) return;
          current.current = [{ x: e.x, y: e.y }];
        })
        .onUpdate((e) => {
          if (!enabled) return;
          current.current.push({ x: e.x, y: e.y });
        })
        .onEnd(() => {
          if (!enabled) return;
          const finished = current.current;
          if (finished.length > 0) {
            const newStroke = {
              color: strokeColor,
              width: strokeWidth,
              points: finished,
            };
            const next = [...strokes, newStroke];
            setStrokes(next);
            onChangeStrokes && onChangeStrokes(next);
          }
          current.current = [];
        }),
    [enabled, strokeColor, strokeWidth, strokes, onChangeStrokes]
  );

  return (
    <View style={style}>
      <GestureDetector gesture={pan}>
        <Svg width={width} height={height}>
          {strokes.map((s, idx) => (
            <Path
              key={idx}
              d={catmullRom2bezier(s.points)}
              fill="none"
              stroke={s.color}
              strokeWidth={s.width}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}
          {current.current.length > 0 && (
            <Path
              d={catmullRom2bezier(current.current)}
              fill="none"
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}
        </Svg>
      </GestureDetector>
    </View>
  );
}