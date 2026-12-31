import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { go } from '../../lib/go';
import { useTheme } from '../../theme';
import { Button, Header, Screen, Words } from '../../ui/kit';
import { useProgress } from '../progress';
import { SettingRows, Way } from './SettingRows';

export function SettingsScreen() {
  const { colours } = useTheme();
  const reset = useProgress((p) => p.reset);
  const [asking, setAsking] = useState(false);
  return (
    <Screen scroll top={<Header title="Settings" back={() => router.dismissTo('/')} />}>
      <Way label="Players" go={() => go('/players')} />
      <SettingRows />
      <Words kind="small" colour={colours.quiet} style={{ marginVertical: 20 }}>No ads, no accounts, nothing collected. Everything stays on this device.</Words>
      {asking
        ? <View style={{ gap: 10 }}><Words>This puts you back to level 1 and clears your daily results, contests and everything you have earned.</Words><Button label="Start over" onPress={() => { reset(); setAsking(false); }} /><Button quiet label="Keep my progress" onPress={() => setAsking(false)} /></View>
        : <Button quiet label="Start over" onPress={() => setAsking(true)} />}
    </Screen>
  );
}
