/** How long things take, in one place, so the whole game moves as one. No movement ever holds up a finger. */
export const motion = {
  /** A button that appears where another was ignores the second half of a double tap for this long. */
  guard: 400,
  /** A mark or a piece landing. The livelier one is for what the player just did. */
  land: { stiffness: 320, damping: 18, livelyDamping: 11 },
  leave: 110,
  /** A placed piece falls, squashes and comes back. */
  drop: { fall: 110, squash: 60, back: 95 },
  /**
   * A success, told in order from the moment of the tap: it lands, the points show and the score rolls, it draws a breath,
   * and an ember flies to the key, where the marker lights and then the count goes up. All in milliseconds. `flight` is how long
   * the ember is in the air, `more` how long after the points what a run adds to them shows, and `count` how long after the marker the count follows.
   */
  story: { land: 110, burst: 520, ring: 380, points: 190, more: 140, read: 1500, short: 1120, score: 220, roll: 270, inhale: 340, ember: 570, flight: 580, count: 200, trail: 260, praise: 280, face: 300 },
  /** The board's border flares up with each piece of a long run, falls back to a low glow within a second, and goes out with a mistake. */
  warm: { rise: 180, hold: 900, fall: 900, cool: 400, /** The flames themselves burn low while the ember flies, so that they don't take the eye from it, and high again with the praise. */ flames: { hold: 240, low: 560, high: 420, fall: 460 } },
  /** One of the five swings of a wrong piece, and how long its face stays before the cross. */
  shake: 70,
  face: 750,
  /** How long a piece stays delighted or shocked before it goes back to looking around. */
  feeling: 1600,
  /** Pieces jump one after another when the board is done. */
  hop: { wait: 180, step: 45, up: 170, down: 190, times: 3 },
  card: 200,
  finish: 260,
  /** When the last piece is home, each life that is left pays its points, one after another. */
  bonus: { wait: 300, step: 330, roll: 220, stay: 480 },
  /** The board celebrates this long before the whole screen does. */
  admire: 3000,
  /** A glum face before the dance, after another go. */
  comeback: 900,
  /** Pieces that come to look over the edge. */
  crowd: { wait: 350, step: 110, rise: 260, bob: 420 },
  /** Squares falling once behind the dance. */
  confetti: { fall: 2600, spread: 900 },
  /** Small flames on their way up from a hard board. */
  embers: { slow: { rise: 2600, spread: 2200 }, brisk: { rise: 1050, spread: 600 } },
  /** A finger that shows what to do, and the wait before it shows it again. */
  show: { tap: 170, slide: 230, wait: 1100 },
  /** After a step of the lesson is done, before the next one. */
  /** Long enough for an eight-year-old to read it. */
  read: (words: string) => 800 + words.split(' ').length * 260,
  /** The least time between two hums of a piece that looks around. */
  quiet: 14_000,
  /** The last life beats, slowly. */
  beat: 620,
  /** Praise that couldn't be read for so long gives way to the next. But quick fingers aren't left without for longer than `patience`: then one is shown at least for a `short` while. */
  praise: { least: 1250, short: 900, patience: 3200 },
  /** How long a word by the board stays: a cheer, and something to read. */
  cheer: 2000,
  notice: 4200,
} as const;
