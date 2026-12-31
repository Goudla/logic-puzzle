import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { Banner } from '../../ui/Banner';
import { Life } from '../../ui/Icon';
import { Button, Card, Header, Screen, Words } from '../../ui/kit';
import { hoursAndMinutes, useNow } from '../../ui/use-now';
import { Avatar } from '../players/Avatar';
import { me, nameOf, usePlayers } from '../players/store';
import { useProgress } from '../progress';
import { CONTEST_FROM, MOST, isOn, minutesLeft, table } from './contest';

const points = (n: number) => `${n} ${n === 1 ? 'point' : 'points'}`;

/** 24 hours of points over the usual levels, against the players on this device and yourself. */
export function ContestScreen() {
  const { colours, words } = useTheme();
  const now = useNow();
  const { level, settings } = useProgress();
  const { height } = useWindowDimensions();
  const still = useReducedMotion() || settings.lessMovement;
  const { list, now: who, startContest, settleContest } = usePlayers();
  const { contest, over } = usePlayers(me);
  const on = contest && isOn(contest, now) ? contest : null;
  // It may have run out just now, or while nobody was looking.
  useEffect(() => settleContest(Date.now()), [settleContest, on]);
  useEffect(() => () => usePlayers.getState().seenOver(), []);
  if (level <= CONTEST_FROM) return <Redirect href="/" />;
  const rows = table(list, who, now);
  const play = () => router.replace(`/play/${level}`);
  return (
    <Screen scroll top={<Header title="24-hour contest" back={() => router.dismissTo('/')} />}>
      <View style={{ gap: 12, marginTop: 8 }}>
        {/* A short phone keeps the button in sight instead. */}
        {height > 700 && <Banner mood={over === null ? 'calm' : 'happy'} still={still} />}
        <Card>
          {on ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                <View accessible accessibilityLabel={points(on.points)} style={{ flex: 1 }}><Words kind="title" as="text">{on.points}</Words><Words>{on.points === 1 ? 'point' : 'points'}</Words></View>
                <View accessible accessibilityLabel={`${hoursAndMinutes(minutesLeft(on, now))} left`} style={{ alignItems: 'flex-end' }}><Words kind="number">{hoursAndMinutes(minutesLeft(on, now))}</Words><Words>left</Words></View>
              </View>
              <Worth times={on.times} />
              <Button label={`Play level ${level}`} onPress={play} style={{ marginTop: 6 }} />
            </>
          ) : (
            <>
              {over !== null && <Words kind="title" live>{`Time’s up! ${points(over)}`}</Words>}
              <Words kind="heading">{over === null ? 'How many points in 24 hours?' : 'Another go?'}</Words>
              <Words>{`Win levels. Each ${words.life} left is a point.`}</Words>
              <Sum />
              <View accessible accessibilityLabel={`Each win makes a ${words.life} worth more, from times 1 up to times ${MOST}`}><Ladder at={1} /></View>
              <Words>{`Win a level, and each ${words.life} is worth more next time. Run out or start again, and it is worth less.`}</Words>
              <Words kind="small" colour={colours.quiet}>The clock keeps running while you sleep. You can start a new contest any time.</Words>
              <Button label="Start my 24 hours" onPress={() => { startContest(Date.now()); play(); }} style={{ marginTop: 6 }} />
            </>
          )}
        </Card>
      </View>
      {!!rows.length && (
        <View style={{ marginTop: 24, gap: 8 }}>
          <Words kind="heading">Best scores on this device</Words>
          {rows.map((row, i) => {
            const player = list.find((p) => p.id === row.player)!;
            const when = row.start === null ? 'now' : new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(row.start);
            const current = row.player === who && row.start === null;
            return (
              <View key={`${row.player}-${row.start}`} accessible accessibilityLabel={`${i + 1}. ${nameOf(list, row.player)}, ${points(row.points)}, ${when}`} style={{ minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, borderRadius: 18, backgroundColor: current ? colours.key : 'transparent', borderWidth: current ? 3 : 0, borderColor: colours.ink }}>
                <Words kind="number" style={{ width: 24, textAlign: 'center' }}>{i + 1}</Words>
                <Avatar face={player.face} frame={player.frame} size={44} />
                <View style={{ flex: 1 }}><Words>{nameOf(list, row.player)}</Words><Words kind="small" colour={colours.quiet}>{when}</Words></View>
                <Words kind="number">{row.points}</Words>
              </View>
            );
          })}
        </View>
      )}
      <Words kind="small" colour={colours.quiet} style={{ marginVertical: 20 }}>This table holds the players on this device and your own best earlier contests. Nobody else is in it.</Words>
    </Screen>
  );
}

/** A first win worked out, the way the finish screen will do it. */
function Sum() {
  const { colours, life, words } = useTheme();
  return (
    <View accessible accessibilityLabel={`3 ${words.lives}, times 1, is 3 points`} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 8, borderRadius: 16, backgroundColor: colours.key }}>
      <View style={{ flexDirection: 'row' }}>{[0, 1, 2].map((i) => <Life key={i} path={life} full colour={colours.life} edge={colours.ink} size={30} />)}</View>
      <Words kind="number">× 1 = 3 points</Words>
    </View>
  );
}

/** What each life left is worth now, out of the most it can be. */
function Worth({ times }: { times: number }) {
  const { words } = useTheme();
  return (
    <View accessible accessibilityLabel={`On your next win, each ${words.life} is worth ${points(times)}. The most is ${MOST}`} style={{ gap: 6 }}>
      <Ladder at={times} />
      <Words>{`Next win: each ${words.life} is ${points(times)}.`}</Words>
    </View>
  );
}

function Ladder({ at }: { at: number }) {
  const { colours, shape } = useTheme();
  return (
    <View aria-hidden style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}>
      {Array.from({ length: MOST }, (_, i) => {
        const now = i + 1 === at;
        return (
          <View key={i} style={{ flex: 1, height: 32 + i * 6, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: now ? shape.edge || 3 : 2, borderColor: now ? colours.ink : colours.line, backgroundColor: now ? colours.action : 'transparent' }}>
            <Words kind="number" maxScale={1.2} colour={now ? colours.onAction : colours.quiet}>{`×${i + 1}`}</Words>
          </View>
        );
      })}
    </View>
  );
}
