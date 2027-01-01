/** How long things take, in one place, so the whole game moves as one. No movement ever holds up a finger. */
export const motion = {
  /** A button that appears where another was ignores the second half of a double tap for this long. */
  guard: 400,
  /** A mark or a piece landing. The livelier one is for what the player just did. */
  land: { stiffness: 320, damping: 18, livelyDamping: 11 },
  leave: 110,
  /** A life comes back: a flame flies to its place from where it was taken back, and gives a little as it lands. */
  comeBack: { fly: 300, land: 260 },
  /** A cross is drawn in two strokes, one after the other, each this long. */
  stroke: 70,
  /** What a wrong try clashed with: a line runs to it, stays to be seen, and goes. */
  clash: { wait: 140, draw: 260, stay: 2600, fade: 240 },
  /** A life goes out: a curl of smoke climbs from where it was. */
  goneOut: 900,
  /** Crosses that are all in place swell one after another, outwards from their piece. */
  ripple: { step: 45, swell: 110, back: 170 },
  /** The one who crosses out for the player jumps from square to square, draws, and is gone. */
  hops: { jump: 230, draw: 110, leave: 160 },
  /** One screen fades into the next, and back. A browser changes them at once. */
  screens: 220,
  /**
   * A fresh board builds itself. The bar fades in, the regions rise in a `wave` from one corner to the other, the last one starting `spread` after the first,
   * the key and the helpers come meanwhile, coast and lines join it all, and the key glows once. The first finger makes it `quick`.
   */
  build: { bar: 60, fade: 220, wave: 180, spread: 480, rise: 340, key: 420, helpers: 600, join: 160, glow: 1000, glows: 460, quick: 110 },
  /** Half-way, every piece looks up. After such a long quiet, one of them looks to where help is. */
  half: 1150,
  stuck: 50_000,
  /** A button gives under the finger and springs back. */
  give: { damping: 9, stiffness: 420 },
  /** A hint shows its squares in the order its sentence gives the reasons: first what it looks at, then each square it is about. */
  point: { look: 160, first: 380, step: 90, most: 640, in: 140 },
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
  bonus: { wait: 540, step: 340, roll: 220, stay: 480, /** Its flame drops into the score. */ fly: 260 },
  /** Before that the key's markers light up in turn, like lamps along a coast. */
  lamps: { wait: 40, step: 45, up: 110, down: 420 },
  /** The board celebrates this long before the whole screen does. */
  admire: 3150,
  /** A glum face before the dance, after another go. */
  comeback: 900,
  /** The finish comes in parts, from the picture down to the way on, and is all there within 1.4 seconds. The times are from when it opens. */
  parts: { title: 220, truth: 340, facts: 440, each: 110, count: 280, gains: 760, sum: 90, on: 880, rise: 240, /** A tap brings in the rest. */ hurry: 90 },
  /** Something earned pops in, and slips to where it is kept when the player goes on. */
  earned: { slip: 440, ring: 300, away: 160 },
  /** A place in the contest that was won climbs past the others, once. */
  climb: { wait: 420, each: 240, most: 900 },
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
