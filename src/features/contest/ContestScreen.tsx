import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme';
import { Life } from '../../ui/Icon';
import { Button, Card, Header, Screen, Words } from '../../ui/kit';
import { hoursAndMinutes, useNow } from '../../ui/use-now';
import { Avatar } from '../players/Avatar';
import { me, nameOf, usePlayers } from '../players/store';
import { useProgress } from '../progress';
import { CONTEST_FROM, MOST, isOn, minutesLeft, table } from './contest';

/** 24 hours of points over the usual levels, against the players on this device and yourself. */
export function ContestScreen() {
  const { colours, life, words } = useTheme();
  const now = useNow();
  const level = useProgress((p) => p.level);
  const { list, now: who, startContest, settleContest } = usePlayers();
  const { contest } = usePlayers(me);
  const on = isOn(contest, now) ? contest : null;
  useEffect(() => { settleContest(Date.now()); }, [settleContest, on === null]);
  if (level <= CONTEST_FROM) return <Redirect href="/" />;
  const rows = table(list, who, now);
  const play = () => router.replace(`/play/${level}`);
  return (
    <Screen scroll>
      <Header title="24-hour contest" back={() => router.dismissTo('/')} />
      <Card style={{ marginTop: 12 }}>
        {on ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
              <View style={{ flex: 1 }}><Words kind="title" live>{`${on.points}`}</Words><Words>{on.points === 1 ? 'point' : 'points'}</Words></View>
              <View style={{ alignItems: 'flex-end' }}><Words kind="number">{hoursAndMinutes(minutesLeft(on, now))}</Words><Words>left</Words></View>
            </View>
            <Worth times={on.times} />
            <Button label={`Play level ${level}`} onPress={play} style={{ marginTop: 6 }} />
          </>
        ) : (
          <>
            <Words kind="heading">How many points can you get in one day?</Words>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Life path={life} full colour={colours.life} edge={colours.ink} size={34} /><Words style={{ flex: 1 }}>{`Win a level, and every ${words.life} you have left is points.`}</Words></View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Words kind="number" style={{ width: 34, textAlign: 'center' }}>×2</Words><Words style={{ flex: 1 }}>{`Each win makes the next one worth more, up to ×${MOST}. Running out or starting again takes one off.`}</Words></View>
            <Button label="Start my 24 hours" onPress={() => { startContest(Date.now()); play(); }} style={{ marginTop: 6 }} />
          </>
        )}
      </Card>
      {!!rows.length && (
        <View style={{ marginTop: 24, gap: 8 }}>
          <Words kind="heading">On this device</Words>
          {rows.map((row, i) => {
            const player = list.find((p) => p.id === row.player)!;
            const when = row.start === null ? 'now' : new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(row.start);
            const current = row.player === who && row.start === null;
            return (
              <View key={`${row.player}-${row.start}`} accessible accessibilityLabel={`${i + 1}. ${nameOf(list, row.player)}, ${row.points} points, ${when}`} style={{ minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, borderRadius: 18, backgroundColor: current ? colours.key : 'transparent', borderWidth: current ? 3 : 0, borderColor: colours.ink }}>
                <Words kind="number" style={{ width: 24, textAlign: 'center' }}>{i + 1}</Words>
                <Avatar face={player.face} frame={player.frame} size={44} />
                <View style={{ flex: 1 }}><Words>{nameOf(list, row.player)}</Words><Words kind="small" colour={colours.quiet}>{when}</Words></View>
                <Words kind="number">{row.points}</Words>
              </View>
            );
          })}
        </View>
      )}
      <Words kind="small" colour={colours.quiet} style={{ marginVertical: 20 }}>The table holds the players on this device and your own best earlier contests. Nobody else is in it.</Words>
    </Screen>
  );
}

/** What each life left is worth now, out of the most it can be. */
function Worth({ times }: { times: number }) {
  const { colours, words, shape } = useTheme();
  return (
    <View accessible accessibilityLabel={`Each ${words.life} left is worth ${times}, up to ${MOST}`} style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {Array.from({ length: MOST }, (_, i) => (
          <View key={i} style={{ flex: 1, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: shape.edge || 2, borderColor: i < times ? colours.ink : colours.line, backgroundColor: i < times ? colours.action : 'transparent' }}>
            <Words kind="number" maxScale={1.2} colour={i < times ? colours.onAction : colours.quiet}>{`×${i + 1}`}</Words>
          </View>
        ))}
      </View>
      <Words kind="small" colour={colours.quiet}>{`Each ${words.life} left is worth ${times} ${times === 1 ? 'point' : 'points'} on your next win.`}</Words>
    </View>
  );
}
