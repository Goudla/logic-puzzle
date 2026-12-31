import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { DAILY_FROM, levelIsHard, today } from '../../content/boards';
import { useTheme } from '../../theme';
import { Icon } from '../../ui/Icon';
import { Button, IconButton, Screen, Words } from '../../ui/kit';
import { motion } from '../../ui/motion';
import { clock } from '../play/clock';
import { useProgress } from '../progress';

export function HomeScreen() {
  const { words, Hero, colours } = useTheme();
  const { width, height } = useWindowDimensions();
  const { level, streak, settings } = useProgress();
  const still = useReducedMotion() || settings.lessMovement;
  const [poked, setPoked] = useState(false);
  const hero = Math.min(340, width * 0.8, Math.max(150, height - 430));
  useEffect(() => {
    if (!poked) return;
    const timer = setTimeout(() => setPoked(false), motion.admire);
    return () => clearTimeout(timer);
  }, [poked]);
  return (
    <Screen colour={colours.stage}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 48 }} />
        <View style={{ flex: 1, minHeight: 48, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' }}>
          {streak > 1 && <><Icon name="wins" colour={colours.onStage} /><Words kind="number" colour={colours.onStage}>{`${streak} wins in a row`}</Words></>}
        </View>
        <IconButton icon="settings" label="Settings" onPress={() => router.push('/settings')} />
      </View>
      <Words kind="title" colour={colours.onStage} style={{ textAlign: 'center', fontSize: 52, lineHeight: 54, marginTop: 6 }}>{words.title}</Words>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Pressable accessible={false} onPress={() => setPoked(true)}><Hero mood={poked ? 'happy' : 'calm'} size={hero} still={still} /></Pressable>
      </View>
      <View style={{ gap: 12 }}>
        <Button big label="Play" about={`Level ${level}${levelIsHard(level) ? ', a hard one' : ''}`} onPress={() => router.push(`/play/${level}`)} />
        <Today open={level > DAILY_FROM} />
      </View>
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
