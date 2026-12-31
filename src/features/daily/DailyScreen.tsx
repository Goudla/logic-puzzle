import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { dailyBoard, today } from '../../content/boards';
import { go } from '../../lib/go';
import { useTheme } from '../../theme';
import { Banner } from '../../ui/Banner';
import { Button, Card, Header, IconButton, Screen, Words } from '../../ui/kit';
import { useLessMotion } from '../../ui/less-motion';
import { useNow } from '../../ui/use-now';
import { useWords } from '../../words';
import { clock, dateOf, headingOf } from '../play/clock';
import { WAY_HOME, keeps } from '../prizes/Slipping';
import { useProgress } from '../progress';
import { firstWeekday } from '../../lib/week';
import { before, daysIn, doneIn, hasMonth, isOpen, monthOf, step } from './month';

export function DailyScreen() {
  const { w, locale } = useWords();
  const { days, settings: { lessMovement } } = useProgress();
  // After midnight it is another day, also for a screen that stayed open.
  const now = today(new Date(useNow()));
  const board = dailyBoard(now);
  const times = Object.values(days).map((d) => d.seconds);
  const { height } = useWindowDimensions();
  const still = useLessMotion() || lessMovement;
  return (
    <Screen scroll top={<Header marks={keeps(WAY_HOME)} title={w.days.title} back={() => router.dismissTo('/')} />}>
      {height > 700 && <View style={{ marginTop: 8 }}><Banner mood={days[now] ? 'happy' : 'calm'} still={still} /></View>}
      <Card style={{ marginTop: 12 }}>
        <Words kind="title">{headingOf(locale, now, { weekday: 'long', day: 'numeric', month: 'long' })}</Words>
        <Words>{board ? [[w.days.sizes(board.size), w.days.levels[board.level - 1]].join(w.comma), w.days.same].join(w.stop) : w.days.none}</Words>
        {!!times.length && <Words kind="number">{days[now] ? w.days.todayAnd(clock(days[now].seconds), clock(Math.min(...times))) : w.days.fastest(clock(Math.min(...times)))}</Words>}
        {board && <Button label={days[now] ? w.days.again : w.play} quiet={!!days[now]} onPress={() => go(`/daily/${now}`)} />}
      </Card>
      <Month key={monthOf(now)} days={days} now={now} />
    </Screen>
  );
}

function Month({ days, now }: { days: Readonly<Record<string, { seconds: number }>>; now: string }) {
  const { colours, Piece } = useTheme();
  const { w, locale } = useWords();
  const [first] = useState(firstWeekday);
  const { width } = useWindowDimensions();
  const [month, setMonth] = useState(monthOf(now));
  const all = daysIn(month);
  const square = Math.floor((Math.min(width, 700) - 32) / 7);
  const head = Math.min(34, square * 0.62);
  const turn = (by: 1 | -1) => <IconButton own off={!hasMonth(step(month, by), now)} icon={by < 0 ? 'back' : 'next'} label={by < 0 ? w.days.earlier : w.days.later} onPress={() => setMonth(step(month, by))} />;
  return (
    <View style={{ marginTop: 22, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {turn(-1)}
        <View style={{ flex: 1, alignItems: 'center' }}><Words kind="heading" live>{headingOf(locale, `${month}-01`, { month: 'long', year: 'numeric' })}</Words><Words kind="small" colour={colours.quiet} style={{ textAlign: 'center' }}>{w.days.doneOf(doneIn(month, days), all.length)}</Words><Words kind="small" colour={colours.quiet} style={{ textAlign: 'center' }}>{w.days.open}</Words></View>
        {turn(1)}
      </View>
      <View style={{ flexDirection: 'row' }} aria-hidden>
        {/* The last of February 2027 is a Sunday. */}
        {Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2027, 1, 28 + ((first + i) % 7))).toISOString().slice(0, 10)).map((d) => <Words key={d} kind="small" maxScale={1.2} colour={colours.quiet} style={{ width: square, textAlign: 'center' }}>{dateOf(locale, d, { weekday: 'narrow' })}</Words>)}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: square * 7 }}>
        {Array.from({ length: before(month, first) }, (_, i) => <View key={i} style={{ width: square }} />)}
        {all.map((date) => {
          const [done, open] = [days[date], isOpen(date, now)];
          const number = <Words kind="small" maxScale={1.2} colour={date === now ? colours.onAction : open ? colours.ink : colours.quiet} style={date === now ? { fontWeight: '800', textDecorationLine: 'underline' } : undefined}>{Number(date.slice(8))}</Words>;
          return (
            <View key={date} style={{ width: square, height: square + 12, padding: 2 }}>
              {open ? (
                <Pressable hitSlop={2} accessibilityRole="button" accessibilityLabel={[dateOf(locale, date, { day: 'numeric', month: 'long' }), date === now && w.days.today, done ? w.days.doneIn(clock(done.seconds)) : w.days.notPlayed].filter(Boolean).join(', ')} onPress={() => go(`/daily/${date}`)}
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
