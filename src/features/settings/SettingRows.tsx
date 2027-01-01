import { Pressable, View, useWindowDimensions } from 'react-native';
import { go } from '../../lib/go';
import { askForMusic } from '../../lib/music';
import { type Words as Themed, useTheme } from '../../theme';
import { Icon, type IconName } from '../../ui/Icon';
import { Words } from '../../ui/kit';
import { type Sentences, useWords } from '../../words';
import { type Settings, useProgress } from '../progress';

const rowsFor = ({ noises }: Themed, { options: o }: Sentences): readonly (readonly [Exclude<keyof Settings, 'language'>, string, string])[] => [
  ['music', o.music, ''],
  ['sound', o.sound, ''],
  ['voice', noises, ''],
  ['vibration', o.vibration, ''],
  ['patterns', o.patterns, o.patternsAbout],
  ['noteAround', o.noteAround, o.noteAroundAbout],
  ['lessMovement', o.lessMovement, ''],
  ['slowerTaps', o.slowTaps, o.slowTapsAbout],
  ['bigger', o.bigger, o.biggerAbout],
];

/** The switches, the same over a board as from home. */
export function SettingRows({ leave }: { /** Before the lesson opens over the board. */ leave?(): void }) {
  const { words, music, voice } = useTheme();
  const { w } = useWords();
  const { settings, change, ahead } = useProgress();
  // A look without music has no switch for it. The boards are changed from home, not under someone's hands, and only once there is something to change.
  const rows = rowsFor(words, w).filter(([key]) => (key === 'music' ? music.length : key === 'voice' ? Object.keys(voice).length : key === 'bigger' ? ahead > 0 && !leave : true));
  return (
    <View>
      <Way label={w.learn.title} open={() => { leave?.(); go('/learn?again=1'); }} />
      {rows.map(([key, name, about]) => (
        <Switch key={key} name={name} about={about} on={settings[key]} flip={() => { if (key === 'music') askForMusic(); change({ [key]: !settings[key] }); }} />
      ))}
    </View>
  );
}

/** A row with a switch. */
export function Switch({ name, about, on, flip }: { name: string; about?: string; on: boolean; flip(): void }) {
  const { colours } = useTheme();
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={about ? `${name}. ${about}` : name} aria-checked={on} onPress={flip}
      style={{ minHeight: 56, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderColor: colours.line }}>
      <View style={{ flex: 1 }}><Words>{name}</Words>{!!about && <Words kind="small" colour={colours.quiet}>{about}</Words>}</View>
      <Track on={on} />
    </Pressable>
  );
}

/** A row that leads to another screen. */
export function Way({ label, now, open, icon }: { label: string; /** Where someone may not be able to read the words. */ icon?: IconName; /** What it is set to. */ now?: string; open(): void }) {
  const { fontScale } = useWindowDimensions();
  const { colours } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={now ? `${label}, ${now}` : label} onPress={open} style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderColor: colours.line }}>
      {icon && <View style={{ flexShrink: 0 }}><Icon name={icon} size={26} colour={colours.ink} /></View>}
      {/* Large words stand one under the other. */}
      <View style={{ flex: 1, flexDirection: fontScale > 1.3 ? 'column' : 'row', columnGap: 12 }}>
        <Words style={{ flexGrow: 1, flexShrink: 1 }}>{label}</Words>
        {now && <Words colour={colours.quiet}>{now}</Words>}
      </View>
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
