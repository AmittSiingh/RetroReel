import React from 'react';
import Svg, { Defs, LinearGradient, Stop, Path, Rect, Filter, FeTurbulence, FeGaussianBlur, FeComponentTransfer, FeFuncA } from 'react-native-svg';

export default function WearAndTearOverlay({ width, height, intensity = 0.5 }) {
  const bendOpacity = 0.18 * intensity;
  const scuffOpacity = 0.08 * intensity;
  const blotchOpacity = 0.06 * intensity;

  return (
    <Svg width={width} height={height} pointerEvents="none">
      <Defs>
        <LinearGradient id="cornerBend" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#000" stopOpacity={bendOpacity} />
          <Stop offset="1" stopColor="#000" stopOpacity="0" />
        </LinearGradient>
        <Filter id="blotch" x="-10%" y="-10%" width="120%" height="120%">
          <FeTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" />
          <FeGaussianBlur stdDeviation="0.6" />
          <FeComponentTransfer>
            <FeFuncA type="linear" slope={blotchOpacity} />
          </FeComponentTransfer>
        </Filter>
      </Defs>

      {/* corner bends */}
      <Path d={`M0,0 L24,0 L0,24 z`} fill="url(#cornerBend)" />
      <Path d={`M${width},0 L${width - 24},0 L${width},24 z`} fill="url(#cornerBend)" />
      <Path d={`M0,${height} L0,${height - 24} L24,${height} z`} fill="url(#cornerBend)" />
      <Path d={`M${width},${height} L${width},${height - 24} L${width - 24},${height} z`} fill="url(#cornerBend)" />

      {/* edge scuffs */}
      <Rect x="0" y="0" width={width} height={height} stroke="#000" strokeOpacity={scuffOpacity} strokeWidth="1" fill="none" />

      {/* chemical blotches */}
      <Rect x="0" y="0" width={width} height={height} filter="url(#blotch)" />
    </Svg>
  );
}