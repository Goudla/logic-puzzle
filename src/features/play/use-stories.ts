import { useCallback, useEffect, useRef, useState } from 'react';
import { type View, useWindowDimensions } from 'react-native';
import type { ComponentRef } from 'react';
import { type Session, kept } from '../../engine/session';
import { arrive, touchDown } from '../../lib/feedback';
import { useTheme } from '../../theme';
import { motion } from '../../ui/motion';
import { type Box, NOTHING_SEEN, type Story, follow } from './story';

const { story } = motion;
/** When the ember is home, when the count goes up, and when nothing of the story moves any more. */
export const HOME = story.ember + story.flight;
export const COUNTED = HOME + story.count;
export const OVER = Math.max(HOME + story.trail, story.points + story.read);

/** The successes that are being told, the regions that aren't ticked off yet because their ember is still in the air, and how many the count still leaves out. */
export function useStories(session: Session | null, { still, sound, vibration }: { still: boolean; sound: boolean; vibration: boolean }) {
  const { tune } = useTheme();
  const { width, height } = useWindowDimensions();
  const [seen, setSeen] = useState(NOTHING_SEEN);
  const [home, setHome] = useState<readonly number[]>([]);
  const [counted, setCounted] = useState<readonly number[]>([]);
  // Worked out while drawing, so that the key never shows a region found for one frame before its ember has even left.
  const now = follow(seen, session);
  if (now !== seen) setSeen(now);
  const { stories } = now;

  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>[]>());
  const stop = useCallback((id: number) => { timers.current.get(id)?.forEach(clearTimeout); timers.current.delete(id); }, []);
  const on = useRef({ tune, sound, vibration });
  useEffect(() => { on.current = { tune, sound, vibration }; });
  useEffect(() => {
    const running = timers.current;
    for (const id of running.keys()) if (!stories.some((s) => s.id === id)) stop(id);
    for (const { id, nth } of stories) {
      if (running.has(id)) continue;
      running.set(id, [
        setTimeout(() => { setHome((all) => [...all.slice(-20), id]); if (!still) touchDown(on.current); }, HOME),
        setTimeout(() => { setCounted((all) => [...all.slice(-20), id]); arrive(nth, on.current.tune, on.current); }, still ? story.points : COUNTED),
        setTimeout(() => setSeen((s) => ({ ...s, stories: s.stories.filter((x) => x.id !== id) })), OVER),
      ]);
    }
  }, [stories, still, stop]);
  useEffect(() => { const running = timers.current; return () => { running.forEach((all) => all.forEach(clearTimeout)); running.clear(); }; }, []);

  // Everything has moved, so nothing would arrive where it should.
  const end = useCallback(() => setSeen((s) => (s.stories.length ? { ...s, stories: [] } : s)), []);
  const [shape, setShape] = useState(`${width} ${height}`);
  if (shape !== `${width} ${height}`) { setShape(`${width} ${height}`); end(); }

  const waiting = still ? [] : stories.filter((s) => !home.includes(s.id)).map((s) => s.region);
  const uncounted = still ? 0 : stories.filter((s) => !counted.includes(s.id)).length;
  return { stories: stories as readonly Story[], waiting, uncounted, end };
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
