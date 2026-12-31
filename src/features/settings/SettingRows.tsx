import { Platform, Switch, View } from 'react-native';
import { useTheme } from '../../theme';
import { Words } from '../../ui/kit';
import { type Settings, useProgress } from '../progress';

const rows: readonly (readonly [keyof Settings, string, string])[] = [
  ['sound', 'Sound effects', ''],
  ['vibration', 'Vibration', ''],
  ['patterns', 'Patterns on colours', 'Helps when colours look alike.'],
  ['noteAround', 'Cross out for me', 'Placing one crosses out all it blocks.'],
  ['lessMovement', 'Less movement', ''],
];

/** The switches, the same over a board as from home. */
export function SettingRows() {
  const { colours } = useTheme();
  const { settings, change } = useProgress();
  return (
    <View>
      {rows.map(([key, name, about]) => (
        <View key={key} style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderColor: colours.line }}>
          <View style={{ flex: 1 }}><Words>{name}</Words>{!!about && <Words kind="small" colour={colours.quiet}>{about}</Words>}</View>
          <Switch accessibilityLabel={name} value={settings[key]} onValueChange={(on) => change({ [key]: on })} trackColor={{ true: colours.action, false: colours.line }} thumbColor={colours.page} {...(Platform.OS === 'web' ? { activeThumbColor: colours.page } : null)} />
        </View>
      ))}
    </View>
  );
}
