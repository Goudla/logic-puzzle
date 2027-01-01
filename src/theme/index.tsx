import { type ReactNode, createContext, useContext, useMemo } from 'react';
import type { TextStyle } from 'react-native';
import type { Language } from '../words';
import { map } from './map';
import { plain } from './plain';
import type { Look, Theme } from './types';

export { lookForHelp, lookUp, onTurn } from './alive';
export type { Drawn, Ending, Look, MarkStep, Mood, Moment, PieceMood, HopStep, Theme, Unit, Utterance, Words } from './types';

/** Add a look here. `EXPO_PUBLIC_THEME` picks one for a build. */
export const themes: Readonly<Record<string, Look>> = { map, plain };

const chosen = themes[process.env.EXPO_PUBLIC_THEME ?? ''] ?? Object.values(themes)[0];

/** The phone's own letters, for the languages a theme's fonts have none for. */
const own: Pick<Theme['type'], 'title' | 'body' | 'number'> = { title: { fontWeight: '900' }, body: { fontWeight: '500' }, number: { fontWeight: '800' } };
const drawnByPhone: readonly Language[] = ['ja', 'ko', 'zh'];

/** A look in one language. What it hasn't been translated to is in English. */
export function speaking(look: Look, language: Language): Theme {
  return { ...look, words: look.words[language] ?? look.words.en, type: drawnByPhone.includes(language) ? { ...look.type, ...own } : look.type };
}
/** Laid over the title's own, so the name of the game keeps its letters among others. */
export const asName = ({ type }: Theme): TextStyle => ({ fontWeight: 'normal', ...type.name });

const Current = createContext<Theme>(speaking(chosen, 'en'));

export function ThemeProvider({ theme = chosen, language = 'en', children }: { theme?: Look; language?: Language; children: ReactNode }) {
  return <Current.Provider value={useMemo(() => speaking(theme, language), [theme, language])}>{children}</Current.Provider>;
}
export const useTheme = () => useContext(Current);
