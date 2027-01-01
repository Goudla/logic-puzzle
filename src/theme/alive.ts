import { useEffect, useState } from 'react';

/** What a character does with its head when nobody touches it. A theme draws as many of these as it has pictures for. */
export type Look = 'front' | 'shut' | 'lookLeft' | 'left1' | 'left2' | 'left3' | 'lookRight' | 'right1' | 'right2' | 'right3' | 'up1' | 'up' | 'down' | 'breatheIn' | 'breatheOut';

const FRAME = 42;
const HOLD = 900;
const turn = (side: 'left' | 'right'): [Look, number][] => {
  const eyes: Look = side === 'left' ? 'lookLeft' : 'lookRight';
  // Eyes first, then the head. It holds, and blinks on the way back, the way heads do.
  return [[eyes, 130], [`${side}1`, FRAME], [`${side}2`, FRAME], [`${side}3`, HOLD], [`${side}2`, FRAME], [`${side}1`, FRAME], ['shut', 110], ['front', 0]];
};
const acts: readonly (readonly [Look, number][])[] = [
  [['shut', 125], ['front', 0]],
  [['shut', 125], ['front', 0]],
  [['breatheIn', 620], ['breatheOut', 560], ['front', 0]],
  turn('left'),
  turn('right'),
  [['up1', 60], ['up', 700], ['up1', 60], ['front', 90], ['down', 110], ['front', 90], ['down', 110], ['front', 0]],
];

/** Told when a head begins to turn, so that it can make a noise. */
const watchers = new Set<() => void>();
export function onTurn(told: () => void): () => void {
  watchers.add(told);
  return () => { watchers.delete(told); };
}

type Listener = (look: Look) => void;
const waiting = new Set<Listener>();
let timer: ReturnType<typeof setTimeout> | null = null;

/** One at a time on the whole screen, with quiet in between. A board is for thinking. */
function next() {
  timer = setTimeout(() => {
    const all = [...waiting];
    const one = all[Math.floor(Math.random() * all.length)];
    if (!one) { timer = null; return; }
    let at = 0;
    const act = acts[Math.floor(Math.random() * acts.length)];
    if (act.length > 2) watchers.forEach((told) => told());
    for (const [look, ms] of act) {
      setTimeout(() => { if (waiting.has(one)) one(look); }, at);
      at += ms;
    }
    setTimeout(next, at);
  }, 700 + Math.random() * 1500);
}

/** Everyone who is there does the same at once, or only one of them does. */
function perform(act: readonly (readonly [Look, number])[], who: readonly Listener[]) {
  let at = 0;
  for (const [look, ms] of act) {
    setTimeout(() => who.forEach((one) => { if (waiting.has(one)) one(look); }), at);
    at += ms;
  }
}
/** All of them look up together. */
export const lookUp = () => perform([['up1', 60], ['up', 950], ['up1', 60], ['front', 0]], [...waiting]);
/** One of them looks down to its right, twice, as if there were something there. */
export const lookForHelp = () => perform([['lookRight', 260], ['front', 90], ['down', 620], ['front', 420], ['lookRight', 260], ['front', 90], ['down', 620], ['front', 0]], [...waiting].slice(0, 1));

/** Where a character is looking just now. Still ones look ahead. */
export function useLook(still: boolean): Look {
  const [look, setLook] = useState<Look>('front');
  useEffect(() => {
    if (still) return;
    waiting.add(setLook);
    if (!timer) next();
    return () => { waiting.delete(setLook); setLook('front'); };
  }, [still]);
  return look;
}
