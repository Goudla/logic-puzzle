import { G, Path, Circle } from 'react-native-svg';
import { Cut, type Inks } from './cut';

/** End on, as they lie in the pile: three, then two, then one. The first goes in the middle. */
const LOGS = [[50, 86], [30, 86], [70, 86], [40, 69], [60, 69], [50, 52]] as const;
const FLAME = 'M50 92C24 92 14 76 14 58C14 44 24 38 28 26C34 34 38 36 43 38C40 22 48 8 60 0C62 20 86 32 86 60C86 78 74 92 50 92Z';
const INNER = 'M50 92C34 92 27 82 27 70C27 58 37 54 41 42C49 50 72 56 72 72C72 84 64 92 50 92Z';

/** A campfire. Every win puts a log on, and the fire grows with it. */
export const campfire = (inks: Inks) => function Campfire({ size, at, most }: { size: number; at: number; most: number }) {
  const { ink, stone, flame, gold } = inks;
  const by = at ? 0.62 + (0.38 * at) / most : 0.42;
  const place = `translate(50 92) scale(${by}) translate(-50 -92)`;
  return (
    <Cut size={size} inks={inks} rim={at ? 'M4 97H96M50 92L18 60L58 4L84 60Z' : 'M4 97H96M30 88L56 52L70 88'}>
      <Path d="M2 98H98" strokeWidth={5} />
      {at > 0 && <><Path d={FLAME} transform={place} fill={flame} strokeWidth={4 / by} /><Path d={INNER} transform={place} fill={gold} strokeWidth={0} /></>}
      {LOGS.slice(0, at).map(([x, y]) => <G key={`${x} ${y}`}><Circle cx={x} cy={y} r={9.6} fill={stone} strokeWidth={3.4} /><Circle cx={x} cy={y} r={4} fill="none" strokeWidth={2} /></G>)}
      {!at && <><Path d="M22 96L62 82M78 96L38 82" stroke={ink} strokeWidth={13} /><Path d="M22 96L62 82M78 96L38 82" stroke={stone} strokeWidth={6} /><Path d={FLAME} transform={place} fill={flame} strokeWidth={4 / by} /></>}
    </Cut>
  );
};

/** A cave on an island. Something glints in the dark, and at the end of the week there is light on it. */
export const cave = (inks: Inks) => function Cave({ size, found }: { size: number; found: boolean }) {
  const { ink, stone, gold, paper, sea, leaf } = inks;
  return (
    <Cut size={size} inks={inks} rim="M4 88C10 66 18 56 26 42C32 24 48 12 62 18C76 26 90 60 96 88Z">
      <Path d="M4 88C10 66 18 56 26 42C32 24 48 12 62 18C76 26 90 60 96 88Z" fill={stone} />
      <Path d="M26 42C32 24 48 12 62 18C68 21 73 30 78 40C70 46 64 34 56 40C48 46 38 38 26 42Z" fill={leaf} />
      <Path d="M28 88V72C28 56 38 48 50 48C62 48 72 56 72 72V88Z" fill={found ? gold : ink} />
      <G strokeWidth={3}><Path d="M34 88V76C34 70 38 68 43 68H57C62 68 66 70 66 76V88Z" fill={found ? paper : stone} /><Path d="M34 78H66" fill="none" /><Path d="M46 75H54V83H46Z" fill={gold} /></G>
      {found
        ? <Path d="M50 54V61M36 60L41 65M64 60L59 65" fill="none" strokeWidth={3.4} />
        : <Path d="M61 54L63 60L69 62L63 64L61 70L59 64L53 62L59 60Z" fill={gold} strokeWidth={0} />}
      <Path d="M0 92H100" stroke={sea} strokeWidth={6} />
      <Path d="M80 62L85 72M16 72L20 64" fill="none" strokeWidth={2.6} />
    </Cut>
  );
};
