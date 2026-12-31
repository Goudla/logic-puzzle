import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import licences from '../../content/licences.json';
import { useTheme } from '../../theme';
import { Icon } from '../../ui/Icon';
import { Header, Screen, Words } from '../../ui/kit';
import { useWords } from '../../words';

/** The licence of everything that ships in the game, made by `npm run licences`. They are in English, as their makers wrote them. */
export function LicencesScreen() {
  const { colours } = useTheme();
  const { w: { about } } = useWords();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <Screen scroll top={<Header title={about.licences} back={() => (router.canGoBack() ? router.back() : router.dismissTo('/about'))} />}>
      <Words style={{ marginVertical: 8 }}>{about.licencesAbout}</Words>
      {licences.map(({ name, by, text }, i) => (
        <View key={i} style={{ borderBottomWidth: 1, borderColor: colours.line }}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${name}: ${by.slice(0, 3).map((b) => b.of).join(', ')}${by.length > 3 ? ` + ${by.length - 3}` : ''}`} aria-expanded={open === i} onPress={() => setOpen(open === i ? null : i)} style={{ minHeight: 56, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1 }}><Words kind="number">{`${name} (${by.length})`}</Words><Words kind="small" colour={colours.quiet} lines={open === i ? undefined : 2}>{by.map((b) => b.of).join(', ')}</Words></View>
            <View style={{ transform: [{ rotate: open === i ? '90deg' : '0deg' }] }}><Icon name="next" size={22} colour={colours.ink} /></View>
          </Pressable>
          {open === i && <Words kind="small" style={{ paddingBottom: 16 }}>{[by.flatMap((b) => b.notice).filter((line, n, all) => all.indexOf(line) === n).join('\n'), text].filter(Boolean).join('\n\n')}</Words>}
        </View>
      ))}
    </Screen>
  );
}
