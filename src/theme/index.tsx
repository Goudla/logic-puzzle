import { type ReactNode, createContext, useContext } from 'react';
import { map } from './map';
import { plain } from './plain';
import type { Theme } from './types';

export { onTurn } from './alive';
export type { Drawn, Ending, Mood, Moment, PieceMood, Theme, Utterance, Words } from './types';

/** Add a look here. `EXPO_PUBLIC_THEME` picks one for a build. */
export const themes: Readonly<Record<string, Theme>> = { map, plain };

const chosen = themes[process.env.EXPO_PUBLIC_THEME ?? ''] ?? Object.values(themes)[0];
const Current = createContext<Theme>(chosen);

export const ThemeProvider = ({ theme = chosen, children }: { theme?: Theme; children: ReactNode }) => <Current.Provider value={theme}>{children}</Current.Provider>;
export const useTheme = () => useContext(Current);
