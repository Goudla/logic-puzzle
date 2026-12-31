/** How long things take, in one place, so the whole game moves as one. No movement ever holds up a finger. */
export const motion = {
  /** A button that appears where another was ignores the second half of a double tap for this long. */
  guard: 400,
  /** A mark or a piece landing. The livelier one is for what the player just did. */
  land: { stiffness: 320, damping: 18, livelyDamping: 11 },
  leave: 110,
  /** A placed piece falls, squashes and comes back. */
  drop: { fall: 110, squash: 60, back: 95 },
  /** One of the five swings of a wrong piece, and how long its face stays before the cross. */
  shake: 70,
  face: 750,
  /** How long a piece stays delighted or shocked before it goes back to looking around. */
  feeling: 1600,
  /** Pieces jump one after another when the board is done. */
  hop: { wait: 180, step: 45, up: 170, down: 190, times: 3 },
  card: 200,
  finish: 260,
  /** The board celebrates this long before the whole screen does. */
  admire: 1700,
  /** Squares falling once behind the dance. */
  confetti: { fall: 2600, spread: 900 },
  /** How long a word by the board stays: a cheer, and something to read. */
  cheer: 1500,
  notice: 4200,
} as const;
