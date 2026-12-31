import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DAILY_FROM, levelIsHard, today } from '../../content/boards';
import { useTheme } from '../../theme';
import { Embers } from '../../ui/Embers';
import { Icon } from '../../ui/Icon';
import { Button, IconButton, Lettering, Panel, Screen, Words } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { clock } from '../play/clock';
import { useProgress } from '../progress';

export function HomeScreen() {
  const { words, Scene, colours } = useTheme();
  const { width } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  const [free, setFree] = useState({ top: 0, height: 0 });
  const { level, streak, settings, seenRules } = useProgress();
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
    <Screen colour={colours.stage} behind={free.height > 0 && <Scene mood={poked ? 'happy' : 'calm'} width={width} top={top + free.top} height={free.height} still={still} />}>
      {hard && !still && <View pointerEvents="none" style={{ position: 'absolute', left: '50%', marginLeft: -width / 2, top: free.top }}><Embers again count={12} width={width} height={free.height} /></View>}
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 48 }} />
        <View style={{ flex: 1, minHeight: 48, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' }}>
          {streak > 1 && <><Icon name="wins" colour={colours.onStage} /><Words kind="number" colour={colours.onStage}>{`${streak} levels in a row`}</Words></>}
        </View>
        <IconButton icon="settings" label="Settings" own onPress={() => router.push('/settings')} />
      </View>
      <Lettering size={56}>{words.title}</Lettering>
      <Pressable accessible={false} onPress={() => setPoked(true)} onLayout={({ nativeEvent: { layout } }) => setFree({ top: layout.y, height: layout.height })} style={{ flex: 1 }} />
      <Panel style={{ gap: 12 }}>
        <Button big label="Play" tag={hard ? 'Hard' : undefined} about={`Level ${level}`} onPress={() => router.push(seenRules || level > 1 ? `/play/${level}` : '/learn')} />
        <Today open={level > DAILY_FROM} />
      </Panel>
    </Screen>
  );
}

function Today({ open }: { open: boolean }) {
  const date = today();
  const done = useProgress((p) => p.days[date]);
  const left = useTimeLeft();
  return (
    <Button big quiet off={!open} icon={open ? undefined : 'lock'} label="Daily" about={!open ? `Opens after level ${DAILY_FROM}` : done ? `Your time ${clock(done.seconds)}` : `${left} left today`}
      onPress={() => router.push(done ? '/daily' : `/daily/${date}`)} />
  );
}

/** Until midnight on the player's own clock, to the minute. */
function useTimeLeft(): string {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 20_000);
    return () => clearInterval(timer);
  }, []);
  const minutes = Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime()) / 60_000);
  return minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} min`;
}
