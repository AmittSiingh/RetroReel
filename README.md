# Polaroid Frames + Aged Paper Background (Prototype)

This directory contains reusable React Native (Expo) components implementing the requested features:

- `src/components/PolaroidFrame.js`: Instant-photo frame with developing animation, tilt shine, shake-to-develop, handwriting, stickers, formats, and textures.
- `src/components/AgedPaperBackground.js`: Authentic aged paper album background with textures, stains, foxing, and a subtle flip wobble.
- `src/components/HandwritingCanvas.js`: Finger writing/drawing on the border using SVG with path smoothing.
- `src/components/StickerPicker.js`: Simple draggable stickers.
- `src/screens/PolaroidPlaygroundScreen.js`: Demo screen that layers multiple Polaroids on the page.
- `src/utils/palettes.js`, `src/utils/animationPresets.js`, `src/styles/theme.js`: Palettes, animation speeds, and theming tokens.

## Install required packages

Run these in your Expo project root:

```bash
npx expo install react-native-reanimated react-native-gesture-handler react-native-svg expo-av expo-sensors expo-linear-gradient @react-native-async-storage/async-storage
```

Ensure `babel.config.js` includes the Reanimated plugin as the LAST plugin:

```js
module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: ['react-native-reanimated/plugin'],
  };
};
```

## Assets
- Place audio files at `assets/sounds/click.mp3`, `assets/sounds/whirr.mp3`, and `assets/sounds/page-rustle.mp3` (or update imports).

## Usage
Import the components and add `PolaroidPlaygroundScreen` to your navigator. Example (React Navigation):

```js
import PolaroidPlaygroundScreen from './src/screens/PolaroidPlaygroundScreen';

<Stack.Screen name="Playground" component={PolaroidPlaygroundScreen} />
```

If you want to use just the `PolaroidFrame`:

```jsx
<PolaroidFrame
  uri={photoUri}
  width={260}
  format="classic"
  frameColor="#F7F3E8"
  speed="normal"
  enableShakeToDevelop
  enableTiltShine
/>
```

Note: The visual textures are done with `react-native-svg` filters and shapes to avoid external texture images.
