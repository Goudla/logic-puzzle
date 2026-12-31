import { useLocalSearchParams } from 'expo-router';
import { LearnScreen } from '../features/learn/LearnScreen';

export default function Learn() {
  return <LearnScreen again={!!useLocalSearchParams<{ again?: string }>().again} />;
}
