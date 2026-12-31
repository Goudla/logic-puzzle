import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { askForMusic } from '../../lib/music';
import { type Theme, useTheme } from '../../theme';
import { Icon } from '../../ui/Icon';
import { Words } from '../../ui/kit';
import { type Settings, useProgress } from '../progress';

const rowsFor = ({ piece }: Theme['words']): readonly (readonly [keyof Settings, string, string])[] => [
  ['music', 'Music', ''],
  ['sound', 'Sound effects', ''],
  ['voice', `${piece.One} noises`, ''],
  ['vibration', 'Vibration', ''],
  ['patterns', 'Patterns on colours', 'Helps when colours look alike.'],
  ['noteAround', 'Cross out for me', 'Fills in the blocked squares.'],
  ['lessMovement', 'Less movement', ''],
  ['slowTaps', 'Slower double taps', 'More time for the second tap.'],
];

/** The switches, the same over a board as from home. */
export function SettingRows({ leave }: { /** Before the lesson opens over the board. */ leave?(): void }) {
  const { colours, words, music, voice } = useTheme();
  const { settings, change } = useProgress();
  // A look without music has no switch for it.
  const rows = rowsFor(words).filter(([key]) => (key === 'music' ? music.length : key === 'voice' ? Object.keys(voice).length : true));
  return (
    <View>
      <Way label="How to play" go={() => { leave?.(); router.push('/learn?again=1'); }} />
      {rows.map(([key, name, about]) => (
        <Pressable key={key} accessibilityRole="switch" accessibilityLabel={about ? `${name}. ${about}` : name} aria-checked={settings[key]} onPress={() => { if (key === 'music') askForMusic(); change({ [key]: !settings[key] }); }}
          style={{ minHeight: 56, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderColor: colours.line }}>
          <View style={{ flex: 1 }}><Words>{name}</Words>{!!about && <Words kind="small" colour={colours.quiet}>{about}</Words>}</View>
          <Track on={settings[key]} />
        </Pressable>
      ))}
    </View>
  );
}

/** A row that leads to another screen. */
export function Way({ label, go }: { label: string; go(): void }) {
  const { colours } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={go} style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderColor: colours.line }}>
      <Words style={{ flex: 1 }}>{label}</Words>
      <View style={{ width: 54, alignItems: 'center' }}><Icon name="next" size={24} colour={colours.ink} /></View>
    </Pressable>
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
