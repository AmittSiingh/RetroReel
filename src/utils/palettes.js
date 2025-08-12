export const PRESET_FRAME_COLORS = {
  white: '#FFFFFF',
  cream: '#F7F3E8',
  black: '#111111',
  mint: '#AEE5CF',
  dustyRose: '#D6A7A4',
  skyBlue: '#A8D5F2',
  butter: '#F6E6A9',
};

export const SEASONAL_PALETTES = {
  valentines: ['#FFC1CC', '#FF8FA3', '#E63946', '#B23A48', '#FDE2E4'],
  halloween: ['#FF6F00', '#E65100', '#3E2723', '#4E342E', '#212121'],
  christmas: ['#1B5E20', '#2E7D32', '#C62828', '#D32F2F', '#F1F8E9'],
  summerPastels: ['#FDE68A', '#A7F3D0', '#C7D2FE', '#FBCFE8', '#FECACA'],
};

export function makeCustomPalette(name, colors) {
  return { name, colors: [...colors] };
}

export function serializeCustomPalettes(palettes) {
  return JSON.stringify(palettes);
}

export function parseCustomPalettes(serialized) {
  if (!serialized) return [];
  try {
    const parsed = JSON.parse(serialized);
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch (error) {
    return [];
  }
}

const STORAGE_KEY = 'custom_palettes_v1';

export async function loadSavedPalettes() {
  try {
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return parseCustomPalettes(raw);
  } catch (e) {
    return [];
  }
}

export async function savePalettes(palettes) {
  try {
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
    await AsyncStorage.setItem(STORAGE_KEY, serializeCustomPalettes(palettes));
    return true;
  } catch (e) {
    return false;
  }
}