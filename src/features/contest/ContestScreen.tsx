import { Redirect, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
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
  const still = useReducedMotion() || settings.lessMovement;
  const { list, now: who, startContest, settleContest } = usePlayers();
  const { contest } = usePlayers(me);
  const on = contest && isOn(contest, now) ? contest : null;
  // The time can run out while somebody is looking.
  const last = useRef(on);
  const [ended, setEnded] = useState<number | null>(null);
  useEffect(() => {
    if (last.current && !on) setEnded(last.current.points);
    last.current = on;
    settleContest(Date.now());
  }, [settleContest, on]);
  if (level <= CONTEST_FROM) return <Redirect href="/" />;
  const rows = table(list, who, now);
  const play = () => router.replace(`/play/${level}`);
  return (
    <Screen scroll top={<Header title="24-hour contest" back={() => router.dismissTo('/')} />}>
      <View style={{ gap: 12, marginTop: 8 }}>
        <Banner mood={ended === null ? 'calm' : 'happy'} still={still} />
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
              {ended !== null && <Words kind="title" live>{`Time’s up! ${points(ended)}`}</Words>}
              <Words kind="heading">{ended === null ? 'How many points can you get in 24 hours?' : 'Another go?'}</Words>
              <Words>{`Win a level, and the ${words.lives} you have left turn into points:`}</Words>
              <Sum />
              <Words>{`Every win makes the next one worth more, up to ×${MOST}. Run out of ${words.lives} or start again, and it goes one step back.`}</Words>
              <Words colour={colours.quiet}>The 24 hours go on while you sleep. You can start a new one any time.</Words>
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

/** One win worked out, the way the finish screen will do it. */
function Sum() {
  const { colours, life, words } = useTheme();
  const [lives, times] = [3, 2];
  return (
    <View accessible accessibilityLabel={`${lives} ${words.lives}, times ${times}, is ${lives * times} points`} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 8, borderRadius: 16, backgroundColor: colours.key }}>
      <View style={{ flexDirection: 'row' }}>{Array.from({ length: lives }, (_, i) => <Life key={i} path={life} full colour={colours.life} edge={colours.ink} size={30} />)}</View>
      <Words kind="number">{`× ${times} = ${lives * times} points`}</Words>
    </View>
  );
}

/** What each life left is worth now, out of the most it can be. */
function Worth({ times }: { times: number }) {
  const { colours, words, shape } = useTheme();
  return (
    <View accessible accessibilityLabel={`On your next win, each ${words.life} is worth ${points(times)}. The most is ${MOST}`} style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {Array.from({ length: MOST }, (_, i) => {
          const now = i + 1 === times;
          return (
            <View key={i} style={{ flex: 1, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: now ? shape.edge || 3 : 0, borderColor: colours.ink, backgroundColor: now ? colours.action : 'transparent' }}>
              <Words kind="number" maxScale={1.2} colour={now ? colours.onAction : colours.quiet}>{`×${i + 1}`}</Words>
            </View>
          );
        })}
      </View>
      <Words>{`Next win: each ${words.life} is ${points(times)}.`}</Words>
    </View>
  );
}
