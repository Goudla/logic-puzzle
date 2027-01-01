export type Spot = { readonly x: number; readonly y: number };

/**
 * Two taps place a piece when the second finger comes down this soon after the first went up. How long either stays down doesn't count, as on the phones
 * themselves. Nobody can see a cross appear and answer it any sooner, so one that is taken back never places anything.
 */
export const DOUBLE_TAP = 250;
/** The same for a player who asked for longer. */
export const SLOW_DOUBLE_TAP = 500;
/** In the lesson, where a wrong one costs nothing, for someone who has missed twice. */
export const ANY_PAIR = 900;
/** Right after a tap on another square someone is crossing out, and two taps have to be as quick as a real pair is. */
const IN_A_ROW = { since: 600, within: 180, slow: 250 } as const;
/** A second tap that slips over the edge still belongs to the first if it is this close and this quick. Anything else is a cross of its own. */
const SLIP = { far: 8, within: 180 } as const;
/** In one square too, two taps further apart than this were meant for two. */
const APART = 24;
/** A cross that is taken back this soon was a slip, and that tap doesn't begin a pair. */
const MOMENT = 700;

const between = (a?: Spot, b?: Spot) => (a && b ? Math.hypot(a.x - b.x, a.y - b.y) : null);

/** Remembers one tap, and what there was `before` it, until it is known whether a second one follows. */
export function twoTaps<T>() {
  let last: { readonly cell: number; readonly spot?: Spot; readonly at: number; readonly before: T; /** It came right after a tap on another square. */ readonly row: boolean } | null = null;
  return {
    first: (cell: number, spot: Spot | undefined, up: number, before: T, down = up) => { last = { cell, spot, at: up, before, row: !!last && last.cell !== cell && down - last.at < IN_A_ROW.since }; },
    /** The first tap, if this one makes two. */
    second: (cell: number, spot: Spot | undefined, down: number, within = DOUBLE_TAP) => {
      if (!last) return null;
      const [gap, far] = [down - last.at, between(last.spot, spot)];
      const most = last.row ? (within > DOUBLE_TAP ? IN_A_ROW.slow : IN_A_ROW.within) : within;
      const pair = last.cell === cell ? gap < most && (far ?? 0) < APART : gap < Math.min(SLIP.within, most) && far !== null && far < SLIP.far;
      if (!pair) return null;
      const found = last;
      last = null;
      return found;
    },
    /** The last tap was on this square too, a moment ago. */
    justNow: (cell: number, down: number) => !!last && last.cell === cell && down - last.at < MOMENT,
    forget: () => { last = null; },
  };
}
