import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useTheme } from '../../theme';
import { Icon } from '../../ui/Icon';
import { Header, Screen, Words } from '../../ui/kit';
import { type Language, languageFor, languageNames, languages, useWords } from '../../words';
import { useProgress } from '../progress';

/** Every language by its own name, so that anyone finds the way back out of one they can't read. */
export function LanguageScreen() {
  const { colours } = useTheme();
  const { w } = useWords();
  const { settings: { language: chosen }, change } = useProgress();
  const row = (language: Language | undefined, name: string, about?: string) => (
    <Pressable key={name} accessibilityRole="radio" accessibilityLanguage={language && languages[language].tag} aria-checked={language === chosen} accessibilityLabel={about ? `${name}, ${about}` : name} onPress={() => change({ language })}
      style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderColor: colours.line, opacity: pressed ? 0.7 : 1 })}>
      <View style={{ flex: 1 }}><Words>{name}</Words>{about && <Words kind="small" colour={colours.quiet}>{about}</Words>}</View>
      {language === chosen && <Icon name="tick" size={26} colour={colours.ink} />}
    </Pressable>
  );
  return (
    <Screen scroll top={<Header title={w.options.language} back={() => (router.canGoBack() ? router.back() : router.dismissTo('/settings'))} />}>
      <View accessibilityRole="radiogroup" accessibilityLabel={w.options.language}>
        {row(undefined, w.options.asPhone, languageNames[languageFor()])}
        {(Object.keys(languageNames) as Language[]).map((id) => row(id, languageNames[id]))}
      </View>
    </Screen>
  );
}
