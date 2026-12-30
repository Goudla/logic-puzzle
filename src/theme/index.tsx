import { type ReactNode, createContext, useContext } from 'react';
import { dragons } from './dragons';
import { plain } from './plain';
import type { Theme } from './types';

export type { Mood, Moment, PieceMood, Theme, Words } from './types';

/** Add a look here. `EXPO_PUBLIC_THEME` picks one for a build. */
export const themes: Readonly<Record<string, Theme>> = { dragons, plain };

const chosen = themes[process.env.EXPO_PUBLIC_THEME ?? ''] ?? Object.values(themes)[0];
const Current = createContext<Theme>(chosen);

export const ThemeProvider = ({ theme = chosen, children }: { theme?: Theme; children: ReactNode }) => <Current.Provider value={theme}>{children}</Current.Provider>;
export const useTheme = () => useContext(Current);
