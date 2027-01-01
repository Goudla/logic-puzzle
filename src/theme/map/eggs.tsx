import { Image } from 'expo-image';
import { View } from 'react-native';
import type { MarkStyle } from '../types';
import sheet from './pictures/placeholder-eggs.webp';

/** On the sheet each land has a column and each step a row, and under them a row half as high with two bits of its shell. Every one stands on the same line, so that nothing jumps from one to the next. */
const LANDS = 10;
const ROWS = ['whole', 'cracked', 'open', 'found'] as const;
const HIGH = ROWS.length + 0.5;

/** One egg for each land. When its dragon is on the map it breaks, and only the empty shell is left. */
export const mark: MarkStyle = {
  Draw: ({ region, size, step }) => (
    <View aria-hidden style={{ width: size, height: size, overflow: 'hidden' }}>
      <Image source={sheet} transition={0} style={{ position: 'absolute', left: -region * size, top: -ROWS.indexOf(step) * size, width: size * LANDS, height: size * HIGH }} />
    </View>
  ),
  Bit: ({ region, i, size }) => (
    <View aria-hidden style={{ width: size, height: size, overflow: 'hidden' }}>
      <Image source={sheet} transition={0} style={{ position: 'absolute', left: -(region * 2 + (i % 2)) * size, top: -ROWS.length * 2 * size, width: size * LANDS * 2, height: size * HIGH * 2 }} />
    </View>
  ),
  free: { size: 1.56 },
};
