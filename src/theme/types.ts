import type { ComponentType } from 'react';
import type { TextStyle } from 'react-native';

/**
 * Everything that makes the game look, sound and speak the way it does.
 * The puzzle, the screens and the saves know nothing about what is in here,
 * so a new look is a new folder next to `plain` and one line in `index.ts`.
 */
export type Theme = {
  readonly id: string;
  readonly words: Words;
  readonly colours: Colours;
  /** Ten, because the largest board has ten regions. Never two that look alike without colour. */
  readonly regions: readonly RegionStyle[];
  readonly board: {
    readonly corner: number;
    readonly edge: number;
    readonly line: number;
    /** How far borders wander from straight, as a share of a cell. 0 is ruler-straight. */
    readonly wobble: number;
  };
  readonly type: { readonly title: TextStyle; readonly body: TextStyle; readonly number: TextStyle };
  /** The piece on the board. Has to read at 34 points. */
  readonly Piece: ComponentType<{ mood: PieceMood; size: number }>;
  /** The character at large size, on the home and finish screens. */
  readonly Hero: ComponentType<{ mood: Mood; size: number }>;
  readonly sounds: Partial<Record<Moment, number>>;
  readonly fonts: Readonly<Record<string, number>>;
};

export type PieceMood = 'calm' | 'happy' | 'wrong';
export type Mood = PieceMood | 'sad' | 'asleep';
export type Moment = 'note' | 'clear' | 'right' | 'wrong' | 'outOfLives' | 'won' | 'undo' | 'tap';

export type Colours = {
  readonly page: string;
  readonly card: string;
  readonly ink: string;
  readonly quiet: string;
  readonly line: string;
  /** The one thing to press next, and what is written on it. */
  readonly action: string;
  readonly onAction: string;
  /** What a hint points at. */
  readonly point: string;
  readonly wrong: string;
};

export type RegionStyle = { readonly name: string; readonly fill: string; readonly ink: string; readonly pattern: Pattern };
export type Pattern = 'plain' | 'dots' | 'slant' | 'back' | 'rings' | 'waves' | 'plus' | 'bars' | 'chevrons' | 'squares';

export type Words = {
  readonly app: string;
  readonly tagline: string;
  readonly piece: { readonly one: string; readonly many: string; readonly One: string };
  readonly region: { readonly one: string; readonly many: string };
  readonly wrong: string;
  readonly outOfLives: { readonly title: string; readonly body: string };
  readonly won: readonly string[];
};
