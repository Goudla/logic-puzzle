/** How long things take, in one place, so the whole game moves as one. No movement ever holds up a finger. */
export const motion = {
  /** A mark or a piece landing. The livelier one is for what the player just did. */
  land: { stiffness: 320, damping: 18, livelyDamping: 11 },
  leave: 110,
  /** One of the five swings of a wrong piece, and how long its face stays before the cross. */
  shake: 70,
  face: 750,
  /** Pieces jump one after another when the board is done. */
  hop: { wait: 180, step: 45, up: 170, down: 190, times: 3 },
  card: 200,
  finish: 260,
} as const;
