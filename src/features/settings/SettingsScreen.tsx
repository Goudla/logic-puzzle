import { router } from 'expo-router';
import { useState } from 'react';
import { go } from '../../lib/go';
import { useTheme } from '../../theme';
import { GrownUp } from '../../ui/GrownUp';
import { Button, Header, Screen, Words } from '../../ui/kit';
import { useProgress } from '../progress';
import { SettingRows, Way } from './SettingRows';

export function SettingsScreen() {
  const { colours } = useTheme();
  const reset = useProgress((p) => p.reset);
  const [asking, setAsking] = useState(false);
  return (
    <Screen scroll top={<Header title="Settings" back={() => router.dismissTo('/')} />}>
      <Way label="Players" open={() => go('/players')} />
      <SettingRows />
      <Words kind="small" colour={colours.quiet} style={{ marginVertical: 20 }}>No ads, no accounts, nothing collected. Everything stays on this device.</Words>
      <Button quiet label="Start over" onPress={() => setAsking(true)} />
      {asking && <GrownUp title="Start over?" about="This puts you back to level 1. Your daily results, contests and everything you have earned will be gone for good." label="Start over" close={() => setAsking(false)} go={() => { reset(); setAsking(false); }} />}
    </Screen>
  );
}
