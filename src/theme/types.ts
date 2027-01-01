import type { ComponentRef, ComponentType, Ref } from 'react';
import type { TextStyle, View } from 'react-native';
import type { Language } from '../words';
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
  /** One region's marker in the key, and what it becomes once its piece is found. */
  readonly mark: MarkStyle;
  readonly hatch?: HatchStyle;
  /** What grows with each win in a contest, from `at` nought up to `most`. A picture that gets larger, never a row of steps. */
  readonly Growing: ComponentType<{ size: number; at: number; most: number }>;
  /** Where the week's path leads. `found` once the player is there. */
  readonly Place: ComponentType<{ size: number; found: boolean }>;
  /** One of the bits that fly up where a piece lands. `i` tells them apart. */
  readonly Scrap: ComponentType<{ region: number; i: number; size: number }>;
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
  /** `name` is for the game's own name, which stays the same in every language. */
  readonly type: { readonly title: TextStyle; readonly body: TextStyle; readonly number: TextStyle; readonly name: TextStyle };
  /** The piece on the board. Has to read at 34 points. */
  readonly Piece: ComponentType<{ mood: PieceMood; size: number; still?: boolean }>;
  /** The character at large size, on the home and finish screens. */
  readonly Hero: ComponentType<HeroProps>;
  /** Things to earn, in the order of `content/prizes.ts`. A frame goes round a face and leaves its middle free. The things find their own places in the `Scene`. */
  readonly prizes: { readonly faces: readonly Drawn[]; readonly frames: readonly Drawn[]; readonly things: readonly Drawn[] };
  readonly sounds: Partial<Record<Moment, number>>;
  /** Small noises the character makes, a few of each, so it doesn't repeat itself. Never words. */
  readonly voice: Partial<Record<Utterance, readonly number[]>>;
  /** A note for each region found, the first one first. The last one stands in for any that are missing. */
  readonly tune: readonly number[];
  /** Calm tunes, one after another. `lasts` is when the next one begins, while this one still rings. */
  readonly music: readonly { readonly source: number; readonly lasts: number }[];
  /** Who crosses out squares for the player, in the air or at work. Without one the crosses come by themselves. */
  readonly Helper?: ComponentType<{ size: number; busy: boolean }>;
  /** What a life looks like, as a filled path on a 24 by 24 grid. */
  readonly life: string;
  /** What climbs from a life as it goes out, as one line on the same square of 24. Without it the life just goes. */
  readonly smoke?: string;
  readonly fonts: Readonly<Record<string, number>>;
  /** Fetched before the first screen, so nothing pops in. */
  readonly pictures: readonly number[];
  /** The clock and battery at the top of the phone. */
  readonly statusBar: 'light' | 'dark';
};

/** `top` is where the free space starts under the name, and `height` how much of it there is above the buttons. */
export type SceneProps = { readonly mood: Mood; /** How a board ended, for a character that takes each ending in its own way. */ readonly ending?: Ending; readonly width: number; readonly top: number; readonly height: number; readonly still?: boolean; /** Closer up, when a board is done. */ readonly near?: boolean; /** The things a player has earned, by number. */ readonly things?: readonly number[]; /** Those of them that are still on their way. Their places stay empty. */ readonly coming?: readonly number[]; /** Told where each of them stands, so that a new one can come to its place. */ put?(n: number): Ref<ComponentRef<typeof View>> };
export type HeroProps = { readonly mood: Mood; readonly size: number; readonly still?: boolean; readonly ending?: Ending };
/** `id` is for the code. What it is called is in the theme's words. */
export type Drawn = { readonly id: string; readonly Draw: ComponentType<{ size: number }> };

/** How a region's marker looks before and after its piece is found. */
export type MarkStyle = {
  /** They have to differ in outline and not only in colour, and read at 20 points. */
  readonly Draw: ComponentType<{ region: number; size: number; found: boolean }>;
  /** It stands free, and its picture is this much larger than its place. Without it the key puts it on a tile of the region's colour. */
  readonly free?: { readonly size: number };
};

/**
 * What a right piece comes out of, as a row of drawn steps in the square that was tapped. Without it the piece simply lands.
 * What is left of it then flies to the key in place of an ember. More steps or other drawings need no change anywhere else.
 */
export type HatchStyle = {
  readonly Draw: ComponentType<{ region: number; size: number; step: number }>;
  /** When each step after the first one comes, in milliseconds after the tap. The last one stays till its shell leaves. */
  readonly at: readonly number[];
  /** How large a picture is for its square. It stands on the square's lower edge. */
  readonly size: number;
  readonly Left: ComponentType<{ region: number; size: number }>;
};

/** The last three belong to a success: it comes down with a bump, draws a breath, and blows out the ember. */
export type PieceMood = 'calm' | 'happy' | 'wrong' | 'landed' | 'inhale' | 'exhale';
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

/** `name` is for the theme itself. What a player reads or hears is in its words. */
export type RegionStyle = { readonly name: string; readonly fill: string };

/** How a board went. `again` took another go, `hard` was a hard board, `alone` had no help and no mistakes, `clean` no mistakes, and `slipped` one or more. */
export type Ending = 'again' | 'hard' | 'alone' | 'clean' | 'slipped';

/** A row, a column or a region, counted from nought. */
export type Unit = { readonly kind: 'row' | 'column' | 'region'; readonly index: number };
type Step = 'land' | 'region' | 'row' | 'column' | 'touch' | 'left' | 'drag' | 'rest' | 'fresh';

/**
 * Every sentence that names the character, the regions or the lives, whole and in one language.
 * Whole, because no two languages bend their words the same way. The rest is in `src/words`.
 */
export type Words = {
  readonly app: string;
  /** The same, broken into lines for the home screen. */
  readonly title: string;
  /** The three rules as one sentence: row and column, region, and none touching. */
  readonly needs: { readonly title: string; readonly rules: readonly [string, string, string] };
  /** In the order of the theme's regions. */
  readonly regions: readonly string[];
  /** `2 of 5 lands`, over the key. */
  readonly regionsDone: (n: number, all: number) => string;

  /** What a square holds, for a screen reader. */
  readonly piece: string;
  readonly noPiece: string;
  readonly goesHere: string;
  readonly place: string;
  readonly placeIt: string;
  readonly placed: string;
  readonly placedAt: (where: string) => string;

  /** A wrong try: said large, and said aloud. */
  readonly regionTaken: string;
  readonly broken: Readonly<Record<'row' | 'column' | 'region' | 'touch', string>>;
  readonly wrong: string;
  readonly undoIt: string;
  /** The same with more to say, the first time Undo would help. */
  readonly undoNew: string;
  readonly how: string;
  /** The same for a screen reader, where a double tap is one press. */
  readonly howSpoken: string;

  readonly outOfLives: { readonly title: string; readonly body: string; readonly contest: string };
  readonly lastLife: { readonly title: string; readonly body: string };
  /** For crossing out all that one piece blocks, and all that every piece blocks. */
  readonly tidy: { readonly one: string; readonly all: string };
  /** For a long run, when the whole board celebrates. */
  readonly party: string;
  /** Said on the way into a hard board. */
  readonly hard: { readonly title: string; readonly body: string };
  /** For each right piece of a run from the second one on, warmer and warmer. The last two take turns when it goes on. */
  readonly praise: readonly [string, string, string, string, string, string];
  /** For a piece that closed the last gap among the regions beside it. One short word. */
  readonly snug: string;
  /** The large words when a board is done, by how it went, and one true thing about it. */
  readonly won: Readonly<Record<Ending, readonly string[]>>;
  readonly truths: { readonly again: string; readonly hard: string; readonly hardClean: string; readonly hardAlone: string; readonly alone: string; readonly clean: string; readonly slippedAlone: string; readonly slipped: (n: number) => string };

  /** What a hint says. Short enough for an 8 year old, and it always names the place. */
  readonly hints: {
    readonly unit: (u: Unit) => string;
    readonly blocks: string;
    /** A region of one square, and the last square left in any of them. */
    readonly only: (u: Unit) => string;
    readonly last: (u: Unit) => string;
    readonly inside: (inner: Unit, outer: Unit) => string;
    readonly either: (u: Unit, blocked: number) => string;
    readonly fill: (these: readonly Unit[], those: readonly Unit[]) => string;
    readonly empties: (u: Unit) => string;
  };

  readonly lesson: {
    readonly steps: Readonly<Record<Step, string>>;
    /** For a screen reader, where a step has to be done another way. */
    readonly spoken: Readonly<Partial<Record<Step, string>>>;
    readonly done: Readonly<Record<Step, string>>;
    readonly over: string;
    readonly cramped: Readonly<Record<Unit['kind'], string>>;
  };

  /** The contest. Points come from the lives that were kept, and from something that grows with each win: the theme says what, and draws it as `Growing`. */
  readonly contest: {
    readonly win: (each: number) => string;
    readonly sum: (lives: number, points: number) => string;
    readonly grows: (each: number, most: number) => string;
    /** What going out or starting again does to it. */
    readonly shrinks: string;
    readonly growsSpoken: (most: number) => string;
    /** What it adds to the next win. Nought before the first one. */
    readonly next: (points: number) => string;
    readonly nextSpoken: (grown: number, most: number) => string;
    /** What starting again costs. */
    readonly price: string;
    readonly earned: (lives: number, grown: number, points: number) => string;
  };
  /** The place at the end of the week's path, drawn as `Place`, where something is found. */
  readonly week: { readonly to: (days: number) => string; readonly got: string; readonly more: (days: number) => string; readonly found: string };

  /** Where its pictures, sounds and letters come from, a sentence or two each. */
  readonly credits: readonly string[];
  /** The switch for the character's voice. */
  readonly noises: string;
  /** Something to earn for `n` right pieces in a row. */
  readonly run: (n: number) => string;
  /** In the order of the theme's prizes. */
  readonly prizes: { readonly faces: readonly string[]; readonly frames: readonly string[]; readonly things: readonly string[] };
  /** What someone sends to a friend. It never says where a piece goes. */
  readonly share: { readonly daily: (date: string, time: string, flawless: boolean) => string; readonly friend: string };
};

/** What a theme's folder holds: a theme with its words in English, and in as many more languages as it likes. */
export type Look = Omit<Theme, 'words'> & { readonly words: { readonly en: Words } & Partial<Readonly<Record<Language, Words>>> };
