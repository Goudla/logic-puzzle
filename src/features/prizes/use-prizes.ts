import type { ComponentType } from 'react';
import { type Prize, prizes } from '../../content/prizes';
import { type Theme, useTheme } from '../../theme';
import { me, usePlayers } from '../players/store';
import { deedsOf, useProgress } from '../progress';
import { idOf, isEarned } from './earned';

type Named = { readonly name: string; readonly Draw: ComponentType<{ size: number }> };
export type Shown = Prize & Named & { readonly id: string; readonly got: boolean; readonly fresh: boolean };

/** How a theme draws a prize, and what it calls it. A look may have fewer drawings than there are prizes, and then those are left out. */
export function drawnAs({ prizes: all, words }: Theme, { kind, n }: Pick<Prize, 'kind' | 'n'>): Named | undefined {
  const drawn = all[`${kind}s`][n];
  return drawn && { name: words.prizes[`${kind}s`][n], Draw: drawn.Draw };
}

/** Everything there is to earn in this look, and what the player already has. */
export function usePrizes() {
  const theme = useTheme();
  const progress = useProgress();
  const player = usePlayers(me);
  const deeds = deedsOf(progress, player);
  const shown = prizes.flatMap((prize): Shown[] => {
    const drawn = drawnAs(theme, prize);
    const [id, got] = [idOf(prize), isEarned(prize.goal, deeds)];
    return drawn ? [{ ...prize, ...drawn, id, got, fresh: got && !!Object.keys(prize.goal).length && !progress.seen.includes(id) }] : [];
  });
  return { shown, deeds, things: shown.filter((p) => p.kind === 'thing' && p.got).map((p) => p.n) };
}

/** With a capital, to stand by itself. */
export const sentence = (name: string) => name[0].toUpperCase() + name.slice(1);
