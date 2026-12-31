import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { dailyBoard, pastDays, today } from '../../content/boards';
import { useTheme } from '../../theme';
import { Icon } from '../../ui/Icon';
import { Button, IconButton, Screen, Words } from '../../ui/kit';
import { clock } from '../play/clock';
import { useProgress } from '../progress';

const levelNames = ['', 'Starter', 'Easy', 'Medium', 'Tricky', 'Fierce'];
const dateOf = (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(undefined, { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

export function DailyScreen() {
  const { colours } = useTheme();
  const days = useProgress((p) => p.days);
  const now = today();
  const board = dailyBoard(now);
  const times = Object.values(days).map((d) => d.seconds);
  return (
    <Screen scroll>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}><IconButton icon="back" label="Home" onPress={() => router.dismissTo('/')} /><Words kind="heading" style={{ marginLeft: 8 }}>Daily boards</Words></View>
      <View style={{ backgroundColor: colours.card, borderRadius: 24, padding: 20, gap: 10, marginVertical: 12 }}>
        <Words kind="title">{dateOf(now, { weekday: 'long', day: 'numeric', month: 'long' })}</Words>
        <Words colour={colours.quiet}>{board ? `${board.size} by ${board.size}, ${levelNames[board.level].toLowerCase()}. Everyone gets the same one.` : 'An update has more daily boards. Levels never run out.'}</Words>
        {!!times.length && <Words kind="number">{`Your best time ${clock(Math.min(...times))}`}</Words>}
        {board && <Button label={days[now] ? `Done in ${clock(days[now].seconds)}` : 'Play'} quiet={!!days[now]} onPress={() => router.push(`/daily/${now}`)} />}
      </View>
      {pastDays(now, 30).filter((d) => d < now).map((date) => (
        <Pressable key={date} accessibilityRole="button" onPress={() => router.push(`/daily/${date}`)} style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: colours.line, gap: 12 }}>
          <Words style={{ flex: 1 }}>{dateOf(date, { weekday: 'short', day: 'numeric', month: 'short' })}</Words>
          <Words colour={colours.quiet}>{days[date] ? clock(days[date].seconds) : 'Not played'}</Words>
          {days[date] && <Icon name="tick" colour={colours.ink} />}
        </Pressable>
      ))}
    </Screen>
  );
}
