import { getLocales } from 'expo-localization';

/**
 * Every language the game speaks, by its own name. `checked` says whether a native speaker has read all of it.
 * One that is not checked may still sound odd: please say so on the repository.
 */
export const languages = {
  en: { name: 'English', tag: 'en', checked: true },
  es: { name: 'Español', tag: 'es', checked: false },
  fr: { name: 'Français', tag: 'fr', checked: false },
  de: { name: 'Deutsch', tag: 'de', checked: false },
  it: { name: 'Italiano', tag: 'it', checked: false },
  pt: { name: 'Português (Brasil)', tag: 'pt-BR', checked: false },
  nl: { name: 'Nederlands', tag: 'nl', checked: false },
  ja: { name: '日本語', tag: 'ja', checked: false },
  ko: { name: '한국어', tag: 'ko', checked: false },
  zh: { name: '简体中文', tag: 'zh-Hans', checked: false },
} as const;
export type Language = keyof typeof languages;
export const isLanguage = (id: unknown): id is Language => typeof id === 'string' && id in languages;

type Locale = { readonly languageCode: string | null; readonly languageTag: string; readonly languageScriptCode?: string | null };
/** Traditional Chinese is not simplified Chinese, so someone who reads it gets the next language on their list. */
const speaks = ({ languageCode, languageScriptCode, languageTag }: Locale) => isLanguage(languageCode) && !(languageCode === 'zh' && (languageScriptCode === 'Hant' || /-(Hant|TW|HK|MO)\b/.test(languageTag)));

/** The first language on the phone's own list that the game speaks. */
export function languageFor(locales: readonly Locale[] = getLocales()): Language {
  const found = locales.find(speaks);
  return found ? (found.languageCode as Language) : 'en';
}

/** Keeps the phone's country for dates where it speaks the same language. */
export const tagFor = (language: Language, locales: readonly Locale[] = getLocales()): string => locales.find((l) => l.languageCode === language && speaks(l))?.languageTag ?? languages[language].tag;
