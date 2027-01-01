import { Image } from 'expo-image';
import { View } from 'react-native';
import type { HatchStyle, MarkStyle, Theme } from '../types';
import sheet from './pictures/placeholder-eggs.webp';

/** On the sheet each land has a column and each picture a row, and under them a row half as high with two bits of its shell. Every one stands on the same line, so that nothing jumps from one to the next. */
const LANDS = 10;
const ROWS = ['whole', 'cracked', 'bursting', 'up', 'empty'] as const;
const HIGH = ROWS.length + 0.5;

function Egg({ region, size, as }: { region: number; size: number; as: (typeof ROWS)[number] }) {
  return (
    <View aria-hidden style={{ width: size, height: size, overflow: 'hidden' }}>
      <Image source={sheet} transition={0} style={{ position: 'absolute', left: -region * size, top: -ROWS.indexOf(as) * size, width: size * LANDS, height: size * HIGH }} />
    </View>
  );
}

/** What flies up where a dragon hatches: bits of its own shell. */
export const Bits: Theme['Scrap'] = ({ region, i, size }) => (
  <View aria-hidden style={{ width: size, height: size, overflow: 'hidden' }}>
    <Image source={sheet} transition={0} style={{ position: 'absolute', left: -(region * 2 + (i % 2)) * size, top: -ROWS.length * 2 * size, width: size * LANDS * 2, height: size * HIGH * 2 }} />
  </View>
);

/** One egg for each land, in its colour and with its drawing. Once its dragon is on the map only the open shell is left. */
export const mark: MarkStyle = { Draw: ({ region, size, found }) => <Egg region={region} size={size} as={found ? 'empty' : 'whole'} />, free: { size: 1.5 } };

/** The egg turns up where its dragon belongs, cracks, and the dragon bursts out of it. */
export const hatch: HatchStyle = {
  Draw: ({ region, size, step }) => <Egg region={region} size={size} as={ROWS[step]} />,
  at: [70, 135, 200],
  size: 1.16,
  Left: ({ region, size }) => <Egg region={region} size={size} as="empty" />,
};
