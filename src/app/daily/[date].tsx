import { Redirect, useLocalSearchParams } from 'expo-router';
import { FIRST_DAY, today } from '../../content/boards';
import { PlayScreen } from '../../features/play/PlayScreen';

export default function Day() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const real = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) && (date === today() || (date >= FIRST_DAY && date < today()));
  return real ? <PlayScreen key={date} slot={{ kind: 'day', date }} /> : <Redirect href="/daily" />;
}
