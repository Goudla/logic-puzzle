import { Image } from 'expo-image';
import type { FunctionComponent } from 'react';
import { PixelRatio, View } from 'react-native';
import { type Look, useLook } from './alive';
import type { Mood } from './types';

/** The pictures on a sheet of heads, six to a row. Every sheet uses this order. */
const ORDER = ['calm', 'shut', 'happy', 'happyUp', 'wrong', 'sad', 'asleep', 'up1', 'up', 'down', 'lookLeft', 'left1', 'left2', 'left3', 'lookRight', 'right1', 'right2', 'right3'] as const;
const [COLUMNS, ROWS] = [6, 3];
type Picture = (typeof ORDER)[number];
/** A second sheet of one row, for what the first one has no picture of yet. */
const MORE = ['inhale', 'exhale', 'landed', 'yawn', 'snug', 'tiny'] as const;
type Extra = (typeof MORE)[number];
const isExtra = (mood: Mood): mood is 'inhale' | 'exhale' | 'landed' => mood === 'inhale' || mood === 'exhale' || mood === 'landed';

const pictureOf = (mood: Exclude<Mood, 'inhale' | 'exhale' | 'landed'>, look: Look): Picture => {
  if (mood !== 'calm') return mood === 'happy' && look === 'up' ? 'happyUp' : mood;
  return look === 'front' ? 'calm' : look;
};

/** One picture from the sheet that never moves, for a player's face. */
export function portrait(sheet: number, picture: Picture): FunctionComponent<{ size: number }> {
  return window(sheet, ORDER.indexOf(picture), ROWS);
}
/** The same from the second sheet. */
export const extra = (sheet: number, picture: Extra): FunctionComponent<{ size: number }> => window(sheet, MORE.indexOf(picture), 1);

function window(sheet: number, i: number, rows: number): FunctionComponent<{ size: number }> {
  return function Portrait({ size }) {
    return <View aria-hidden style={{ width: size, height: size, overflow: 'hidden' }}><Image source={sheet} transition={0} style={{ position: 'absolute', left: -(i % COLUMNS) * size, top: -Math.floor(i / COLUMNS) * size, width: size * COLUMNS, height: size * rows }} /></View>;
  };
}

/**
 * A character's head from one sheet of ready pictures, slid about under a window. A new look moves one view,
 * so a board of ten stays light. `fills` is how much of a picture's width the head takes up.
 */
export function fromSheet({ small, large, more, fills, sharp }: { small: number; large: number; /** The second sheet, in both sizes. Without it the piece looks happy instead. */ more?: { readonly small: number; readonly large: number }; fills: number; /** How many pixels wide one picture on the small sheet is. */ sharp: number }): FunctionComponent<{ mood: Mood; size: number; still?: boolean }> {
  return function Head({ mood, size, still = false }) {
    const look = useLook(still || (mood !== 'calm' && mood !== 'happy'));
    const acting = isExtra(mood);
    const i = ORDER.indexOf(pictureOf(acting ? 'happy' : mood, look));
    const w = size / fills;
    const big = w * PixelRatio.get() > sharp * 1.15;
    return (
      <View aria-hidden style={{ width: size, height: size }}>
        <View style={{ position: 'absolute', left: (size - w) / 2, top: (size - w) / 2, width: w, height: w, overflow: 'hidden' }}>
          <Image source={big ? large : small} transition={0} style={{ position: 'absolute', left: -(i % COLUMNS) * w, top: -Math.floor(i / COLUMNS) * w + (acting && more ? w * ROWS : 0), width: w * COLUMNS, height: w * ROWS }} />
          {/* Always there, so that it is ready the moment it is needed. */}
          {more && <Image source={big ? more.large : more.small} transition={0} style={{ position: 'absolute', left: acting ? -MORE.indexOf(mood) * w : 0, top: acting ? 0 : w, width: w * MORE.length, height: w }} />}
        </View>
      </View>
    );
  };
}
