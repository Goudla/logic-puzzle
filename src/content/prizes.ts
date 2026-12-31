/** What there is to earn, and how. A theme draws them: the n-th face here is the n-th face there. Nothing is random and nothing is sold. */
export type Kind = 'face' | 'frame' | 'thing';
export type Goal = Partial<Readonly<Record<'levels' | 'weeks' | 'dailies' | 'run' | 'contest', number>>>;
export type Prize = { readonly kind: Kind; readonly n: number; /** An empty one is there from the start. */ readonly goal: Goal };

const goals: Readonly<Record<Kind, readonly Goal[]>> = {
  face: [{}, {}, {}, { levels: 8 }, { weeks: 3 }, { dailies: 7 }, { contest: 40 }, { levels: 30 }, { run: 40 }, { weeks: 6 }],
  frame: [{}, {}, { levels: 5 }, { weeks: 2 }, { levels: 20 }, { dailies: 15 }, { run: 60 }, { contest: 100 }],
  thing: [{ levels: 3 }, { weeks: 1 }, { levels: 15 }, { dailies: 3 }, { run: 20 }, { levels: 50 }, { weeks: 4 }, { weeks: 5 }],
};

export const prizes: readonly Prize[] = (Object.keys(goals) as Kind[]).flatMap((kind) => goals[kind].map((goal, n) => ({ kind, n, goal })));
export const idOf = ({ kind, n }: Pick<Prize, 'kind' | 'n'>) => `${kind}${n}`;
