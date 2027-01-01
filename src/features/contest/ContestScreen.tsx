import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useTheme } from '../../theme';
import { Banner } from '../../ui/Banner';
import { Life } from '../../ui/Icon';
import { Button, Card, Header, Screen, Words } from '../../ui/kit';
import { useLessMotion } from '../../ui/less-motion';
import { useNow } from '../../ui/use-now';
import { useWords } from '../../words';
import { Avatar } from '../players/Avatar';
import { me, nameOf, usePlayers } from '../players/store';
import { useProgress } from '../progress';
import { Climbing, useClimb } from './Climbing';
import { CONTEST_FROM, EACH, MOST, isOn, minutesLeft, table, worth } from './contest';

/** Between two rows of the table. */
const ROWS = 8;

/** 24 hours of points over the usual levels, against the players on this device and yourself. */
export function ContestScreen() {
  const { colours, words, Growing } = useTheme();
  const { w, locale } = useWords();
  const now = useNow();
  const { level, settings } = useProgress();
  const { width, height, fontScale } = useWindowDimensions();
  const picture = width < 380 ? 84 : 112;
  // Large words get the whole width, under the picture.
  const large = fontScale > 1.3;
  const beside = { flexDirection: large ? 'column' : 'row', alignItems: large ? 'flex-start' : 'center', columnGap: 14, rowGap: 4 } as const;
  const still = useLessMotion() || settings.lessMovement;
  const { list, now: who, startContest, settleContest } = usePlayers();
  const { contest, over } = usePlayers(me);
  const on = contest && isOn(contest, now) ? contest : null;
  // It may have run out just now, or while nobody was looking.
  useEffect(() => settleContest(Date.now()), [settleContest, on]);
  useEffect(() => () => usePlayers.getState().seenOver(), []);
  const rows = table(list, who, now);
  const climb = useClimb(rows, who, still);
  if (level <= CONTEST_FROM) return <Redirect href="/" />;
  const left = on ? minutesLeft(on, now) : 0;
  const time = w.hours(Math.floor(left / 60), left % 60);
  const play = () => router.replace(`/play/${level}`);
  const begin = !on && <Button label={w.contest.start} onPress={() => { startContest(Date.now()); play(); }} style={{ marginTop: 6 }} />;
  // Where the explanation fills the screen, the way in stays in sight under it.
  const apart = height < 500 || large;
  return (
    <Screen scroll foot={apart && begin} top={<Header title={w.contest.title} back={() => router.dismissTo('/')} />}>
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
              <View accessible accessibilityRole="image" accessibilityLabel={`${words.contest.nextSpoken(on.grown, MOST)} ${words.contest.next(on.grown * EACH)}`} style={beside}>
                <Growing size={picture} at={on.grown} most={MOST} />
                <Words style={large ? undefined : { flex: 1 }}>{words.contest.next(on.grown * EACH)}</Words>
              </View>
              <Button label={w.contest.play(level)} onPress={play} style={{ marginTop: 6 }} />
            </>
          ) : (
            <>
              {over !== null && <Words kind="title" live>{`${w.main.timeUp} ${w.points(over)}`}</Words>}
              <Words kind="heading">{over === null ? w.contest.how : w.contest.again}</Words>
              <Words>{words.contest.win(EACH)}</Words>
              <Sum />
              <View style={beside}>
                <View accessible accessibilityRole="image" accessibilityLabel={words.contest.growsSpoken(MOST)}><Growing size={picture} at={MOST} most={MOST} /></View>
                <Words style={large ? undefined : { flex: 1 }}>{words.contest.grows(EACH, MOST)}</Words>
              </View>
              <Words>{words.contest.shrinks}</Words>
              <Words kind="small" colour={colours.quiet}>{w.contest.asleep}</Words>
              {!apart && begin}
            </>
          )}
        </Card>
      </View>
      {!!rows.length && (
        <View style={{ marginTop: 24, gap: ROWS }}>
          <Words kind="heading">{w.contest.best}</Words>
          {rows.map((row, i) => {
            const player = list.find((p) => p.id === row.player)!;
            const when = row.start === null ? w.now : new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(row.start);
            const current = row.player === who && row.start === null;
            const from = !climb.by ? 0 : i === climb.now ? climb.by : i > climb.now && i <= climb.now + climb.by ? -1 : 0;
            return (
              <Climbing key={`${row.player}-${row.start}`} from={from} gap={ROWS} still={still}>
              <View accessible accessibilityLabel={`${i + 1}. ${nameOf(list, row.player, w)}, ${w.points(row.points)}, ${when}`} style={{ minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, borderRadius: 18, backgroundColor: current ? colours.key : 'transparent', borderWidth: current ? 3 : 0, borderColor: colours.ink }}>
                <Words kind="number" style={{ width: 24, textAlign: 'center' }}>{i + 1 + (climb.there ? 0 : from)}</Words>
                <Avatar face={player.face} frame={player.frame} size={44} />
                <View style={{ flex: 1 }}><Words>{nameOf(list, row.player, w)}</Words><Words kind="small" colour={colours.quiet}>{when}</Words></View>
                <Words kind="number">{row.points}</Words>
              </View>
              </Climbing>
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
    <View accessible accessibilityRole="image" accessibilityLabel={words.contest.sum(3, worth(3, 0))} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 8, borderRadius: 16, backgroundColor: colours.key }}>
      <View style={{ flexDirection: 'row' }}>{[0, 1, 2].map((i) => <Life key={i} path={life} full colour={colours.life} edge={colours.ink} size={30} />)}</View>
      <Words kind="number">{`= ${w.points(worth(3, 0))}`}</Words>
    </View>
  );
}
