import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { PRESET_FRAME_COLORS, SEASONAL_PALETTES, loadSavedPalettes } from '../utils/palettes';

let ReanimatedColorPicker;
try {
  // Optional dependency: reanimated-color-picker
  ReanimatedColorPicker = require('reanimated-color-picker').default;
} catch (e) {
  ReanimatedColorPicker = null;
}

export default function FrameColorPicker({ value, onChange, premium = false }) {
  const basePresets = Object.values(PRESET_FRAME_COLORS);
  const [customs, setCustoms] = useState([]);

  React.useEffect(() => {
    (async () => setCustoms(await loadSavedPalettes()))();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.section}>Presets</Text>
      <SwatchRow colors={basePresets} onSelect={onChange} selected={value} />

      <Text style={styles.section}>Seasonal</Text>
      {Object.keys(SEASONAL_PALETTES).map((key) => (
        <View key={key} style={styles.row}>          
          <Text style={styles.rowLabel}>{key}</Text>
          <SwatchRow colors={SEASONAL_PALETTES[key]} onSelect={onChange} selected={value} />
        </View>
      ))}

      {premium && (
        <View style={{ marginTop: 12 }}>
          <Text style={styles.section}>Custom</Text>
          {ReanimatedColorPicker ? (
            <ReanimatedColorPicker value={value} onComplete={({ hex }) => onChange && onChange(hex)} style={{ height: 200 }} />
          ) : (
            <Text style={{ opacity: 0.7 }}>Install `reanimated-color-picker` to enable the advanced picker</Text>
          )}
        </View>
      )}
    </View>
  );
}

function SwatchRow({ colors, onSelect, selected }) {
  return (
    <View style={styles.swatchRow}>
      {colors.map((c, idx) => (
        <Pressable key={`${c}-${idx}`} onPress={() => onSelect && onSelect(c)} style={[styles.swatch, { backgroundColor: c, borderColor: selected === c ? '#111' : 'rgba(0,0,0,0.1)' }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%' },
  section: { fontWeight: '600', marginVertical: 6 },
  row: { marginBottom: 8 },
  rowLabel: { width: 120, textTransform: 'capitalize', opacity: 0.6 },
  swatchRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  swatch: { width: 28, height: 28, borderRadius: 4, borderWidth: 2 },
});