export type Spot = { readonly x: number; readonly y: number };

/** Two taps place a piece when the second finger comes down this soon after the first went up. How long either stays down doesn't count, as on the phones themselves. */
export const DOUBLE_TAP = 320;
/** The same for a player who needs longer. It turns itself on in the lesson, and there is a switch for it. */
export const SLOW_DOUBLE_TAP = 900;
/** A second tap that slips over the edge into the next cell still belongs to the first. Two cells tapped on purpose are further apart. */
const near = (a?: Spot, b?: Spot) => !!a && !!b && Math.hypot(a.x - b.x, a.y - b.y) < 14;

/** Remembers one tap, and what there was `before` it, until it is known whether a second one follows. */
export function twoTaps<T>() {
  let last: { readonly cell: number; readonly spot?: Spot; readonly at: number; readonly before: T } | null = null;
  return {
    first: (cell: number, spot: Spot | undefined, up: number, before: T) => { last = { cell, spot, at: up, before }; },
    /** The first tap, if this one makes two. */
    second: (cell: number, spot: Spot | undefined, down: number, within = DOUBLE_TAP) => {
      const found = last && down - last.at < within && (last.cell === cell || near(last.spot, spot)) ? last : null;
      if (found) last = null;
      return found;
    },
    forget: () => { last = null; },
  };
}
