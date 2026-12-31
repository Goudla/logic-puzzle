import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DAILY_FROM, levelIsHard, today } from '../../content/boards';
import { useTheme } from '../../theme';
import { Embers } from '../../ui/Embers';
import { Button, IconButton, Lettering, Panel, Screen } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { hoursAndMinutes, useNow } from '../../ui/use-now';
import { CONTEST_FROM, isOn } from '../contest/contest';
import { clock } from '../play/clock';
import { Avatar } from '../players/Avatar';
import { me, usePlayers } from '../players/store';
import { Week, useWeek } from '../prizes/Week';
import { WEEK } from '../prizes/earned';
import { usePrizes } from '../prizes/use-prizes';
import { useProgress } from '../progress';

/** New things come one at a time: the week's path after this level, and the player's own page after that one. */
const WEEK_FROM = 2;
const ME_FROM = 3;

export function HomeScreen() {
  const { words, Scene, colours } = useTheme();
  const { width, height } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  const [free, setFree] = useState({ top: 0, height: 0 });
  const { level, settings, seenRules } = useProgress();
  const player = usePlayers(me);
  const { shown, things } = usePrizes();
  const fresh = shown.some((p) => p.fresh);
  const { done } = useWeek();
  const hard = levelIsHard(level);
  // Nothing moves while another screen covers this one.
  const covered = !useIsFocused();
  const still = useReducedMotion() || settings.lessMovement || covered;
  const [poked, setPoked] = useState(false);
  useEffect(() => {
    if (!poked) return;
    const timer = setTimeout(() => setPoked(false), motion.admire);
    return () => clearTimeout(timer);
  }, [poked]);
  return (
    <Screen colour={colours.stage} behind={free.height > 0 && <Scene mood={poked ? 'happy' : 'calm'} width={width} top={top + free.top} height={free.height} still={still} things={things} />}>
      {hard && !still && <View pointerEvents="none" style={{ position: 'absolute', left: '50%', marginLeft: -width / 2, top: free.top }}><Embers again count={12} width={width} height={free.height} /></View>}
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {level > ME_FROM ? (
          <Pressable accessibilityRole="button" accessibilityLabel={fresh ? 'You, with something new' : 'You'} onPress={() => router.push('/me')} style={({ pressed }) => ({ width: 56, height: 56, opacity: pressed ? 0.8 : 1 })}>
            <Avatar face={player.face} frame={player.frame} size={56} />
            {fresh && <View style={{ position: 'absolute', right: -2, top: -2, width: 20, height: 20, borderRadius: 10, backgroundColor: colours.action, borderWidth: 3, borderColor: colours.ink }} />}
          </Pressable>
        ) : <View style={{ width: 48 }} />}
        <View style={{ flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center' }}>
          {level > WEEK_FROM && <Week width={Math.min(300, Math.min(width, 700) - 32 - 56 - 48 - 16)} line={colours.onStage} label={`Day ${done} of ${WEEK} to your next gift`} />}
        </View>
        <IconButton icon="settings" label="Settings" own onPress={() => router.push('/settings')} />
      </View>
      {/* A short phone gives the space to the map. */}
      <Lettering size={height < 680 ? 42 : 56}>{words.title}</Lettering>
      <Pressable accessible={false} onPress={() => setPoked(true)} onLayout={({ nativeEvent: { layout } }) => setFree({ top: layout.y, height: layout.height })} style={{ flex: 1 }} />
      <Panel style={{ gap: 12 }}>
        <Button big label="Play" tag={hard ? 'Hard' : undefined} about={`Level ${level}`} onPress={() => router.push(seenRules || level > 1 ? `/play/${level}` : '/learn')} />
        <Extras level={level} />
      </Panel>
    </Screen>
  );
}

/** The daily, and beside it the contest once that has opened. */
function Extras({ level }: { level: number }) {
  const date = today();
  const now = useNow();
  const done = useProgress((p) => p.days[date]);
  const { contest } = usePlayers(me);
  const [open, both] = [level > DAILY_FROM, level > CONTEST_FROM];
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const left = `${hoursAndMinutes(Math.ceil((midnight.getTime() - now) / 60_000))} left`;
  const about = !open ? `Opens after level ${DAILY_FROM}` : done ? (both ? `Done, ${clock(done.seconds)}` : `Your time ${clock(done.seconds)}`) : both ? left : `${left} today`;
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <Button big quiet off={!open} icon={open ? undefined : 'lock'} label="Daily" about={about} onPress={() => router.push(done ? '/daily' : `/daily/${date}`)} style={{ flex: 1 }} />
      {both && <Button big quiet label="Contest" about={contest && isOn(contest, now) ? `${contest.points} points` : '24 hours'} onPress={() => router.push('/contest')} style={{ flex: 1 }} />}
    </View>
  );
}
