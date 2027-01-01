import { useCallback, useEffect, useRef, useState } from 'react';
import { type View, useWindowDimensions } from 'react-native';
import type { ComponentRef } from 'react';
import { type Session, kept } from '../../engine/session';
import { arrive, touchDown } from '../../lib/feedback';
import { useTheme } from '../../theme';
import { motion } from '../../ui/motion';
import { type Box, NOTHING_SEEN, type Story, follow } from './story';

const { story } = motion;
/** When the ember leaves, when it is home, when the count goes up, and when nothing of the story moves any more. Without movement it is the same order, and only the flight is left out. */
export const clockOf = (still: boolean) => {
  const leaves = still ? story.points + story.calm : story.ember;
  const home = still ? leaves : leaves + story.flight;
  return { leaves, home, counted: home + story.count, over: home + story.trail };
};

const { counted: COUNTED } = clockOf(false);

/** The successes that are being told, the regions that aren't ticked off yet, those whose ember is in the air, and how many the count still leaves out. */
export function useStories(session: Session | null, { still, sound, vibration }: { still: boolean; sound: boolean; vibration: boolean }) {
  const { tune } = useTheme();
  const { width, height } = useWindowDimensions();
  const [seen, setSeen] = useState(NOTHING_SEEN);
  const [flying, setFlying] = useState<readonly number[]>([]);
  const [home, setHome] = useState<readonly number[]>([]);
  const [counted, setCounted] = useState<readonly number[]>([]);
  // Worked out while drawing, so that the key never shows a region found for one frame before its ember has even left.
  const now = follow(seen, session);
  if (now !== seen) setSeen(now);
  const { stories } = now;

  const running = useRef(new Map<number, { readonly began: number; readonly timers: ReturnType<typeof setTimeout>[] }>());
  const on = useRef({ tune, sound, vibration });
  useEffect(() => { on.current = { tune, sound, vibration }; });
  useEffect(() => {
    const all = running.current;
    const clock = clockOf(still);
    const stop = (id: number) => all.get(id)?.timers.forEach(clearTimeout);
    for (const id of all.keys()) if (!stories.some((s) => s.id === id)) { stop(id); all.delete(id); }
    /** Plays what is left of it from a moment of its clock on. */
    const tell = ({ id, nth }: Story, from: number) => {
      const then = (at: number, what: () => void) => setTimeout(what, Math.max(0, at - from));
      const known = (ids: readonly number[]) => [...ids.slice(-20), id];
      stop(id);
      all.set(id, { began: Date.now() - from, timers: [
        then(clock.leaves, () => setFlying(known)),
        then(clock.home, () => { setHome(known); arrive(nth, on.current.tune, on.current); }),
        then(clock.counted, () => { setCounted(known); touchDown(on.current); }),
        then(clock.over, () => setSeen((s) => ({ ...s, stories: s.stories.filter((x) => x.id !== id) }))),
      ] });
    };
    for (const told of stories) {
      const known = all.get(told.id);
      if (!known) tell(told, 0);
      // The next one has landed, so the ember of this one leaves now. Nobody has to wait for it.
      else if (told !== stories.at(-1) && Date.now() - known.began < clock.leaves) tell(told, clock.leaves);
    }
  }, [stories, still]);
  useEffect(() => { const all = running.current; return () => { all.forEach(({ timers }) => timers.forEach(clearTimeout)); all.clear(); }; }, []);

  // Everything has moved, so nothing would arrive where it should.
  const end = useCallback(() => setSeen((s) => (s.stories.length ? { ...s, stories: [] } : s)), []);
  const [shape, setShape] = useState(`${width} ${height}`);
  if (shape !== `${width} ${height}`) { setShape(`${width} ${height}`); end(); }

  const waiting = stories.filter((s) => !home.includes(s.id));
  const uncounted = stories.filter((s) => !counted.includes(s.id)).length;
  return { stories, waiting: waiting.map((s) => s.region), flying: waiting.filter((s) => flying.includes(s.id)).map((s) => s.region), uncounted, end };
}

/** How many of the lives that were kept have paid their points so far, at the end. All of them, unless a board has just been won here. `together` is for where they are counted one by one on the next screen. */
export function useBonus(session: Session | null, still: boolean, together = false): number {
  const left = session?.status === 'won' && session.event.kind === 'won' && !still ? kept(session) : 0;
  const [paid, setPaid] = useState(0);
  useEffect(() => {
    setPaid(0);
    if (!left) return;
    const timers = together ? [setTimeout(() => setPaid(left), COUNTED)] : Array.from({ length: left }, (_, i) => setTimeout(() => setPaid(i + 1), COUNTED + motion.bonus.wait + i * motion.bonus.step));
    return () => timers.forEach(clearTimeout);
  }, [left, together]);
  return left ? Math.min(paid, left) : Infinity;
}

export type Places = { readonly put: (name: string) => (view: ComponentRef<typeof View> | null) => void; readonly find: (name: string) => Promise<Box | null> };

/** Things on the screen that others fly to. They are measured when they are needed, so it is right on every phone and either way up. */
export function usePlaces(): Places {
  const all = useRef(new Map<string, ComponentRef<typeof View>>());
  const putters = useRef(new Map<string, ReturnType<Places['put']>>());
  // Always the same one for the same name, so that what is put there isn't drawn again for nothing.
  const put = useCallback((name: string) => {
    const known = putters.current.get(name);
    if (known) return known;
    const putter: ReturnType<Places['put']> = (view) => { if (view) all.current.set(name, view); else all.current.delete(name); };
    putters.current.set(name, putter);
    return putter;
  }, []);
  const find = useCallback((name: string) => new Promise<Box | null>((done) => {
    const view = all.current.get(name);
    if (view) view.measureInWindow((x, y, width, height) => done({ x, y, width, height })); else done(null);
  }), []);
  return useRef({ put, find }).current;
}
