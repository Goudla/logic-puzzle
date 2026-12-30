import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Switch, View } from 'react-native';
import { useTheme } from '../../theme';
import { Button, IconButton, Screen, Words } from '../../ui/kit';
import { type Settings, useProgress } from '../progress';

const rows: [keyof Settings, string, string][] = [
  ['sound', 'Sounds', ''],
  ['vibration', 'Vibration', ''],
  ['patterns', 'Patterns on colours', 'Helps when colours look alike.'],
  ['noteAround', 'Cross out for me', 'Placing one crosses out every square it blocks.'],
  ['lessMovement', 'Less movement', ''],
];

export function SettingsScreen() {
  const { colours } = useTheme();
  const { settings, change, reset } = useProgress();
  const [asking, setAsking] = useState(false);
  return (
    <Screen scroll>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}><IconButton icon="back" label="Home" onPress={() => router.dismissTo('/')} /><Words kind="heading" style={{ marginLeft: 8 }}>Settings</Words></View>
      {rows.map(([key, name, about]) => (
        <View key={key} style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderColor: colours.line }}>
          <View style={{ flex: 1 }}><Words>{name}</Words>{!!about && <Words kind="small" colour={colours.quiet}>{about}</Words>}</View>
          <Switch accessibilityLabel={name} value={settings[key]} onValueChange={(on) => change({ [key]: on })} trackColor={{ true: colours.action, false: colours.line }} thumbColor={colours.page} {...(Platform.OS === 'web' ? { activeThumbColor: colours.page } : null)} />
        </View>
      ))}
      <Words kind="small" colour={colours.quiet} style={{ marginVertical: 20 }}>No ads, no accounts, nothing collected. Everything stays on this device.</Words>
      {asking
        ? <View style={{ gap: 10 }}><Words>This puts you back to level 1 and clears your daily results.</Words><Button label="Start over" onPress={() => { reset(); setAsking(false); }} /><Button quiet label="Keep my progress" onPress={() => setAsking(false)} /></View>
        : <Button quiet label="Start over" onPress={() => setAsking(true)} />}
    </Screen>
  );
}
