import type { ComponentType } from 'react';
import type { TextStyle } from 'react-native';
import type { GroundProps } from './ground';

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
    /** Corner of the tray under the board, if it has one. */
    readonly corner: number;
    /** Space between two squares. The same everywhere. */
    readonly gap: number;
    /** Corner of a square, as a share of its width. */
    readonly round: number;
    /** Whether the board sits in a tray. */
    readonly framed: boolean;
    /** What a hint lays over the squares it isn't about, and how much of it shows. */
    readonly dim: readonly [colour: string, opacity: number];
    /** Draws a line round a set of squares the way the board's own borders run, with a square 100 wide. Straight if left out. */
    readonly cut?: (size: number, has: (cell: number) => boolean) => string;
    /** The ground has drawings on it, so a cross covers the one it stands on. */
    readonly busy?: boolean;
  };
  /** The board without its pieces, drawn once for a whole board. `squares` and `map` make one. */
  readonly Ground: ComponentType<GroundProps>;
  /** One region's drawing by itself, for the key. Has to read at 20 points. */
  readonly Marker: ComponentType<{ region: number; size: number }>;
  /** The picture with the character in it, on the home screen and when a board is done. `alone` makes the simplest one. */
  readonly Scene: ComponentType<SceneProps>;
  readonly shape: {
    /** The outline of a button, and how far it stands off the page. Nought for flat ones. */
    readonly edge: number;
    readonly lift: number;
    /** What the buttons at the bottom stand on, if they do. */
    readonly panel?: string;
    /** Fill of the big lettering, which then gets an outline in the ink's colour. */
    readonly lettering?: string;
  };
  readonly type: { readonly title: TextStyle; readonly body: TextStyle; readonly number: TextStyle };
  /** The piece on the board. Has to read at 34 points. */
  readonly Piece: ComponentType<{ mood: PieceMood; size: number; still?: boolean }>;
  /** The character at large size, on the home and finish screens. */
  readonly Hero: ComponentType<{ mood: Mood; size: number; still?: boolean }>;
  /** Things to earn, in the order of `content/prizes.ts`. A frame goes round a face and leaves its middle free. The things find their own places in the `Scene`. */
  readonly prizes: { readonly faces: readonly Drawn[]; readonly frames: readonly Drawn[]; readonly things: readonly Drawn[] };
  readonly sounds: Partial<Record<Moment, number>>;
  /** Small noises the character makes, a few of each, so it doesn't repeat itself. Never words. */
  readonly voice: Partial<Record<Utterance, readonly number[]>>;
  /** Calm tunes, one after another. `lasts` is when the next one begins, while this one still rings. */
  readonly music: readonly { readonly source: number; readonly lasts: number }[];
  /** What a life looks like, as a filled path on a 24 by 24 grid. */
  readonly life: string;
  readonly fonts: Readonly<Record<string, number>>;
  /** Fetched before the first screen, so nothing pops in. */
  readonly pictures: readonly number[];
  /** The clock and battery at the top of the phone. */
  readonly statusBar: 'light' | 'dark';
};

/** `top` is where the free space starts under the name, and `height` how much of it there is above the buttons. */
export type SceneProps = { readonly mood: Mood; readonly width: number; readonly top: number; readonly height: number; readonly still?: boolean; /** Closer up, when a board is done. */ readonly near?: boolean; /** The things a player has earned, by number. */ readonly things?: readonly number[] };
export type Drawn = { readonly name: string; readonly Draw: ComponentType<{ size: number }> };

export type PieceMood = 'calm' | 'happy' | 'wrong';
export type Mood = PieceMood | 'sad' | 'asleep';
/** `pass` is a finger sliding over one more cell. */
export type Moment = 'note' | 'clear' | 'right' | 'wrong' | 'outOfLives' | 'won' | 'undo' | 'pass';

/** What the character has something to say about: landing, looking around, a mistake and a win. */
export type Utterance = 'land' | 'look' | 'wrong' | 'won';

export type Colours = {
  readonly page: string;
  readonly card: string;
  readonly ink: string;
  readonly quiet: string;
  readonly line: string;
  /** The home and celebration backdrop, and what is written on it. */
  readonly stage: string;
  readonly onStage: string;
  /** What the board lies on during play, and what is written on it. */
  readonly table: string;
  readonly onTable: string;
  /** What the board sits in, and the edges and shades on it. */
  readonly tray: string;
  /** A cross, and the edge that makes it show on every square. */
  readonly cross: string;
  readonly crossEdge: string;
  readonly life: string;
  /** The one thing to press next, and what is written on it. */
  readonly action: string;
  readonly onAction: string;
  /** Every other button. */
  readonly key: string;
  /** What a hint points at. */
  readonly point: string;
  readonly wrong: string;
};

export type RegionStyle = { readonly name: string; readonly fill: string };

/** How a board went. `again` took another go, `hard` was a hard board, `alone` had no help and no mistakes, `clean` no mistakes, and `slipped` one or more. */
export type Ending = 'again' | 'hard' | 'alone' | 'clean' | 'slipped';

export type Words = {
  readonly app: string;
  /** The same, broken into lines for the home screen. */
  readonly title: string;
  readonly tagline: string;
  readonly piece: { readonly one: string; readonly many: string; readonly One: string };
  readonly region: { readonly one: string; readonly One: string; readonly many: string };
  /** The three rules as one sentence: row and column, region, and none touching. */
  readonly needs: { readonly title: string; readonly rules: readonly [string, string, string] };
  readonly wrong: string;
  /** What one life is called. */
  readonly life: string;
  readonly lives: string;
  readonly outOfLives: { readonly title: string; readonly body: string };
  readonly lastLife: { readonly title: string; readonly body: string };
  /** For crossing out all that one piece blocks, and all that every piece blocks. */
  readonly tidy: { readonly one: string; readonly all: string };
  /** For a long run, when the whole board celebrates. */
  readonly party: string;
  /** Said on the way into a hard board. */
  readonly hard: { readonly title: string; readonly body: string };
  /** The large words when a board is done, by how it went. */
  readonly won: Readonly<Record<Ending, readonly string[]>>;
  /** Said now and then, for a run of right pieces. */
  readonly praise: readonly string[];
};
