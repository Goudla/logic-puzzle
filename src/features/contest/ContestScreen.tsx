import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { Banner } from '../../ui/Banner';
import { Life } from '../../ui/Icon';
import { Button, Card, Header, Screen, Words } from '../../ui/kit';
import { useNow } from '../../ui/use-now';
import { useWords } from '../../words';
import { Avatar } from '../players/Avatar';
import { me, nameOf, usePlayers } from '../players/store';
import { useProgress } from '../progress';
import { CONTEST_FROM, MOST, isOn, minutesLeft, table } from './contest';

/** 24 hours of points over the usual levels, against the players on this device and yourself. */
export function ContestScreen() {
  const { colours, words } = useTheme();
  const { w, locale } = useWords();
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
  const left = on ? minutesLeft(on, now) : 0;
  const time = w.hours(Math.floor(left / 60), left % 60);
  const play = () => router.replace(`/play/${level}`);
  return (
    <Screen scroll top={<Header title={w.contest.title} back={() => router.dismissTo('/')} />}>
      <View style={{ gap: 12, marginTop: 8 }}>
        {/* A short phone keeps the button in sight instead. */}
        {height > 700 && <Banner mood={over === null ? 'calm' : 'happy'} still={still} />}
        <Card>
          {on ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', flexWrap: 'wrap', columnGap: 12 }}>
                <View accessible accessibilityLabel={w.points(on.points)} style={{ flexGrow: 1 }}><Words kind="title" as="text">{on.points}</Words><Words>{w.pointsUnder(on.points)}</Words></View>
                <Words kind="number" style={{ textAlign: 'right' }}>{w.left(time)}</Words>
              </View>
              <Worth times={on.times} />
              <Button label={w.contest.play(level)} onPress={play} style={{ marginTop: 6 }} />
            </>
          ) : (
            <>
              {over !== null && <Words kind="title" live>{`${w.main.timeUp} ${w.points(over)}`}</Words>}
              <Words kind="heading">{over === null ? w.contest.how : w.contest.again}</Words>
              <Words>{words.contest.win}</Words>
              <Sum />
              <View accessible accessibilityLabel={words.contest.growsSpoken(MOST)}><Ladder at={1} /></View>
              <Words>{words.contest.grows}</Words>
              <Words kind="small" colour={colours.quiet}>{w.contest.asleep}</Words>
              <Button label={w.contest.start} onPress={() => { startContest(Date.now()); play(); }} style={{ marginTop: 6 }} />
            </>
          )}
        </Card>
      </View>
      {!!rows.length && (
        <View style={{ marginTop: 24, gap: 8 }}>
          <Words kind="heading">{w.contest.best}</Words>
          {rows.map((row, i) => {
            const player = list.find((p) => p.id === row.player)!;
            const when = row.start === null ? w.now : new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(row.start);
            const current = row.player === who && row.start === null;
            return (
              <View key={`${row.player}-${row.start}`} accessible accessibilityLabel={`${i + 1}. ${nameOf(list, row.player, w)}, ${w.points(row.points)}, ${when}`} style={{ minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, borderRadius: 18, backgroundColor: current ? colours.key : 'transparent', borderWidth: current ? 3 : 0, borderColor: colours.ink }}>
                <Words kind="number" style={{ width: 24, textAlign: 'center' }}>{i + 1}</Words>
                <Avatar face={player.face} frame={player.frame} size={44} />
                <View style={{ flex: 1 }}><Words>{nameOf(list, row.player, w)}</Words><Words kind="small" colour={colours.quiet}>{when}</Words></View>
                <Words kind="number">{row.points}</Words>
              </View>
            );
          })}
        </View>
      )}
      <Words kind="small" colour={colours.quiet} style={{ marginVertical: 20 }}>{w.contest.who}</Words>
    </Screen>
  );
}

/** A first win worked out, the way the finish screen will do it. */
function Sum() {
  const { colours, life, words } = useTheme();
  const { w } = useWords();
  return (
    <View accessible accessibilityLabel={words.contest.sum} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 8, borderRadius: 16, backgroundColor: colours.key }}>
      <View style={{ flexDirection: 'row' }}>{[0, 1, 2].map((i) => <Life key={i} path={life} full colour={colours.life} edge={colours.ink} size={30} />)}</View>
      <Words kind="number">{`× 1 = ${w.points(3)}`}</Words>
    </View>
  );
}

/** What each life left is worth now, out of the most it can be. */
function Worth({ times }: { times: number }) {
  const { words } = useTheme();
  return (
    <View accessible accessibilityLabel={words.contest.nextSpoken(times, MOST)} style={{ gap: 6 }}>
      <Ladder at={times} />
      <Words>{words.contest.next(times)}</Words>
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
