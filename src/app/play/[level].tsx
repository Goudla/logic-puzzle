import { Redirect, useLocalSearchParams } from 'expo-router';
import { PlayScreen } from '../../features/play/PlayScreen';
import { useProgress } from '../../features/progress';

export default function Level() {
  const n = Number(useLocalSearchParams<{ level: string }>().level);
  const reached = useProgress((p) => p.level);
  const taught = useProgress((p) => p.seenRules);
  if (n === 1 && reached === 1 && !taught) return <Redirect href="/learn" />;
  // Finishing a level moves `reached` on before the next one opens, so one ahead is fine.
  return Number.isInteger(n) && n >= 1 && n <= reached ? <PlayScreen key={n} slot={{ kind: 'level', n }} /> : <Redirect href="/" />;
}
