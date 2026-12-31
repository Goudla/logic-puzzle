import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { dailyBoard, today } from '../../content/boards';
import { go } from '../../lib/go';
import { useTheme } from '../../theme';
import { Banner } from '../../ui/Banner';
import { Button, Card, Header, IconButton, Screen, Words } from '../../ui/kit';
import { useNow } from '../../ui/use-now';
import { clock, dateOf } from '../play/clock';
import { useProgress } from '../progress';
import { before, daysIn, doneIn, hasMonth, isOpen, monthOf, step } from './month';

const levelNames = ['', 'starter', 'easy', 'medium', 'tricky', 'fierce'];

export function DailyScreen() {
  const { days, settings: { lessMovement } } = useProgress();
  // After midnight it is another day, also for a screen that stayed open.
  const now = today(new Date(useNow()));
  const board = dailyBoard(now);
  const times = Object.values(days).map((d) => d.seconds);
  const { height } = useWindowDimensions();
  const still = useReducedMotion() || lessMovement;
  return (
    <Screen scroll top={<Header title="Daily boards" back={() => router.dismissTo('/')} />}>
      {height > 700 && <View style={{ marginTop: 8 }}><Banner mood={days[now] ? 'happy' : 'calm'} still={still} /></View>}
      <Card style={{ marginTop: 12 }}>
        <Words kind="title">{dateOf(now, { weekday: 'long', day: 'numeric', month: 'long' })}</Words>
        <Words>{board ? `${board.size} by ${board.size}, ${levelNames[board.level]}. Everyone gets the same one.` : 'An update has more daily boards. Levels never run out.'}</Words>
        {!!times.length && <Words kind="number">{days[now] ? `Today: ${clock(days[now].seconds)}. Your fastest: ${clock(Math.min(...times))}` : `Your fastest ever: ${clock(Math.min(...times))}`}</Words>}
        {board && <Button label={days[now] ? 'Play it again' : 'Play'} quiet={!!days[now]} onPress={() => go(`/daily/${now}`)} />}
      </Card>
      <Month key={monthOf(now)} days={days} now={now} />
    </Screen>
  );
}

function Month({ days, now }: { days: Readonly<Record<string, { seconds: number }>>; now: string }) {
  const { colours, Piece } = useTheme();
  const { width } = useWindowDimensions();
  const [month, setMonth] = useState(monthOf(now));
  const all = daysIn(month);
  const square = Math.floor((Math.min(width, 700) - 32) / 7);
  const head = Math.min(34, square * 0.62);
  const turn = (by: 1 | -1) => <IconButton own off={!hasMonth(step(month, by), now)} icon={by < 0 ? 'back' : 'next'} label={by < 0 ? 'Earlier month' : 'Later month'} onPress={() => setMonth(step(month, by))} />;
  return (
    <View style={{ marginTop: 22, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {turn(-1)}
        <View style={{ flex: 1, alignItems: 'center' }}><Words kind="heading" live>{dateOf(`${month}-01`, { month: 'long', year: 'numeric' })}</Words><Words kind="small" colour={colours.quiet}>{`${doneIn(month, days)} of ${all.length} days done`}</Words><Words kind="small" colour={colours.quiet}>Past days stay open.</Words></View>
        {turn(1)}
      </View>
      <View style={{ flexDirection: 'row' }} aria-hidden>
        {/* The first of March 2027 is a Monday. */}
        {['01', '02', '03', '04', '05', '06', '07'].map((d) => <Words key={d} kind="small" maxScale={1.2} colour={colours.quiet} style={{ width: square, textAlign: 'center' }}>{dateOf(`2027-03-${d}`, { weekday: 'narrow' })}</Words>)}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: square * 7 }}>
        {Array.from({ length: before(month) }, (_, i) => <View key={i} style={{ width: square }} />)}
        {all.map((date) => {
          const [done, open] = [days[date], isOpen(date, now)];
          const number = <Words kind="small" maxScale={1.2} colour={open ? colours.ink : colours.quiet} style={date === now ? { fontWeight: '800', textDecorationLine: 'underline' } : undefined}>{Number(date.slice(8))}</Words>;
          return (
            <View key={date} style={{ width: square, height: square + 12, padding: 2 }}>
              {open ? (
                <Pressable hitSlop={2} accessibilityRole="button" accessibilityLabel={`${dateOf(date, { day: 'numeric', month: 'long' })}, ${date === now ? 'today, ' : ''}${done ? `done in ${clock(done.seconds)}` : 'not played'}`} onPress={() => go(`/daily/${date}`)}
                  style={({ pressed }) => ({ flex: 1, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: date === now ? 3.5 : 2, borderColor: colours.ink, backgroundColor: date === now ? colours.action : colours.key, opacity: pressed ? 0.7 : 1 })}>
                  {number}{done && <Piece mood="happy" size={head} still />}
                </Pressable>
              ) : <View aria-hidden style={{ flex: 1, alignItems: 'center', justifyContent: 'center', opacity: 0.7 }}>{number}</View>}
            </View>
          );
        })}
      </View>
    </View>
  );
}
