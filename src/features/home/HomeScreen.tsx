import { router } from 'expo-router';
import { View } from 'react-native';
import { levelIsHard, today } from '../../content/boards';
import { useTheme } from '../../theme';
import { Button, IconButton, Screen, Words } from '../../ui/kit';
import { useProgress } from '../progress';

export function HomeScreen() {
  const { words, Hero, colours } = useTheme();
  const { level, streak, days } = useProgress();
  const done = days[today()];
  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}><IconButton icon="settings" label="Settings" onPress={() => router.push('/settings')} /></View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        <Hero mood="calm" size={220} />
        <Words kind="title" style={{ textAlign: 'center' }}>{words.app}</Words>
        <Words colour={colours.quiet} style={{ textAlign: 'center' }}>{streak > 1 ? `${streak} levels in a row` : words.tagline}</Words>
      </View>
      <View style={{ gap: 12 }}>
        <Button label={levelIsHard(level) ? `Play level ${level}, a hard one` : `Play level ${level}`} onPress={() => router.push(`/play/${level}`)} />
        <Button quiet icon="day" label={done ? "Today's board: done" : "Today's board"} onPress={() => router.push('/daily')} />
      </View>
    </Screen>
  );
}
