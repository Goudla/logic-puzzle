import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useTheme } from '../../theme';
import { Icon } from '../../ui/Icon';
import { Words } from '../../ui/kit';
import { type Settings, useProgress } from '../progress';

const rows: readonly (readonly [keyof Settings, string, string])[] = [
  ['sound', 'Sound effects', ''],
  ['vibration', 'Vibration', ''],
  ['patterns', 'Patterns on colours', 'Helps when colours look alike.'],
  ['noteAround', 'Cross out for me', 'Fills in the blocked squares.'],
  ['lessMovement', 'Less movement', ''],
];

/** The switches, the same over a board as from home. */
export function SettingRows({ leave }: { /** Before the lesson opens over what is there now. */ leave?(): void }) {
  const { colours } = useTheme();
  const { settings, change, rulesAgain } = useProgress();
  return (
    <View>
      {rows.map(([key, name, about]) => (
        <Pressable key={key} accessibilityRole="switch" accessibilityLabel={about ? `${name}. ${about}` : name} accessibilityState={{ checked: settings[key] }} onPress={() => change({ [key]: !settings[key] })}
          style={{ minHeight: 56, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderColor: colours.line }}>
          <View style={{ flex: 1 }}><Words>{name}</Words>{!!about && <Words kind="small" colour={colours.quiet}>{about}</Words>}</View>
          <Track on={settings[key]} />
        </Pressable>
      ))}
      <Pressable accessibilityRole="button" accessibilityLabel="How to play" onPress={() => { leave?.(); rulesAgain(); router.replace('/play/1'); }} style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Words style={{ flex: 1 }}>How to play</Words>
        <View style={{ width: 54, alignItems: 'center', transform: [{ scaleX: -1 }] }}><Icon name="back" size={24} colour={colours.ink} /></View>
      </Pressable>
    </View>
  );
}

function Track({ on }: { on: boolean }) {
  const { colours } = useTheme();
  return (
    <View style={{ width: 54, height: 32, borderRadius: 16, borderWidth: 2.5, borderColor: colours.ink, backgroundColor: on ? colours.action : colours.line, justifyContent: 'center' }}>
      <View style={{ width: 27, height: 27, borderRadius: 14, borderWidth: 2.5, borderColor: colours.ink, backgroundColor: colours.key, alignSelf: on ? 'flex-end' : 'flex-start', alignItems: 'center', justifyContent: 'center' }}>{on && <Icon name="tick" size={16} colour={colours.ink} />}</View>
    </View>
  );
}
