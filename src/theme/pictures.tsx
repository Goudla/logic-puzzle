import { Image } from 'expo-image';
import type { FunctionComponent } from 'react';
import { PixelRatio, View } from 'react-native';
import { type Look, useLook } from './alive';
import type { Mood } from './types';

/** The pictures on a sheet of heads, six to a row. Every sheet uses this order. */
const ORDER = ['calm', 'shut', 'happy', 'happyUp', 'wrong', 'sad', 'asleep', 'up1', 'up', 'down', 'lookLeft', 'left1', 'left2', 'left3', 'lookRight', 'right1', 'right2', 'right3'] as const;
const [COLUMNS, ROWS] = [6, 3];
type Picture = (typeof ORDER)[number];
/** A second sheet of one row: the steps of a hop, and a breath. */
const MORE = ['gather', 'rising', 'top', 'falling', 'landed', 'breatheIn', 'breatheOut'] as const;
type Extra = (typeof MORE)[number];
const extra = (of: Mood | Look): Extra | null => (MORE as readonly string[]).includes(of) ? of as Extra : null;

/** What the first sheet shows. Where that has no picture of it, a hop is simply happy, and a breath is calm. */
const pictureOf = (mood: Mood, look: Look): Picture => {
  if (extra(mood)) return 'happy';
  if (mood !== 'calm') return mood === 'happy' && look === 'up' ? 'happyUp' : mood as Picture;
  return look === 'front' || extra(look) ? 'calm' : look as Picture;
};

/** One picture from the sheet that never moves, for a player's face. */
export function portrait(sheet: number, picture: Picture): FunctionComponent<{ size: number }> {
  return window(sheet, ORDER.indexOf(picture), ROWS);
}
function window(sheet: number, i: number, rows: number): FunctionComponent<{ size: number }> {
  return function Portrait({ size }) {
    return <View aria-hidden style={{ width: size, height: size, overflow: 'hidden' }}><Image source={sheet} transition={0} style={{ position: 'absolute', left: -(i % COLUMNS) * size, top: -Math.floor(i / COLUMNS) * size, width: size * COLUMNS, height: size * rows }} /></View>;
  };
}

/**
 * A character's head from one sheet of ready pictures, slid about under a window. A new look moves one view,
 * so a board of ten stays light. `fills` is how much of a picture's width the head takes up.
 */
export function fromSheet({ small, large, more, fills, sharp }: { small: number; large: number; /** The second sheet, in both sizes. */ more?: { readonly small: number; readonly large: number }; fills: number; /** How many pixels wide one picture on the small sheet is. */ sharp: number }): FunctionComponent<{ mood: Mood; size: number; still?: boolean }> {
  return function Head({ mood, size, still = false }) {
    const look = useLook(still || (mood !== 'calm' && mood !== 'happy'));
    const acting = more ? extra(mood) ?? (mood === 'calm' ? extra(look) : null) : null;
    const i = ORDER.indexOf(pictureOf(mood, look));
    const w = size / fills;
    const big = w * PixelRatio.get() > sharp * 1.15;
    return (
      <View aria-hidden style={{ width: size, height: size }}>
        <View style={{ position: 'absolute', left: (size - w) / 2, top: (size - w) / 2, width: w, height: w, overflow: 'hidden' }}>
          <Image source={big ? large : small} transition={0} style={{ position: 'absolute', left: -(i % COLUMNS) * w, top: -Math.floor(i / COLUMNS) * w + (acting ? w * ROWS : 0), width: w * COLUMNS, height: w * ROWS }} />
          {/* Always there, so that it is ready the moment it is needed. */}
          {more && <Image source={big ? more.large : more.small} transition={0} style={{ position: 'absolute', left: acting ? -MORE.indexOf(acting) * w : 0, top: acting ? 0 : w, width: w * MORE.length, height: w }} />}
        </View>
      </View>
    );
  };
}
