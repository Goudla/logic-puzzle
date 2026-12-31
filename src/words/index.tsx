import { type ReactNode, createContext, useContext } from 'react';
import { de } from './de';
import { type Sentences, en } from './en';
import { es } from './es';
import { fr } from './fr';
import { it } from './it';
import { ja } from './ja';
import { ko } from './ko';
import { type Language, languageFor, languages, tagFor } from './languages';
import { nl } from './nl';
import { pt } from './pt';
import { zh } from './zh';

export { type Language, isLanguage, languageFor, languages } from './languages';
export type { Sentences } from './en';

export const sentences: Readonly<Record<Language, Sentences>> = { en, es, fr, de, it, pt, nl, ja, ko, zh };

type Spoken = { readonly language: Language; /** For dates: the language, and the country if the phone is set to one that speaks it. */ readonly locale: string; readonly w: Sentences };
const speak = (language: Language): Spoken => ({ language, locale: tagFor(language), w: sentences[language] });
const Current = createContext<Spoken>(speak('en'));

/** `chosen` is what a player picked in settings. Without it the game follows the phone. */
export const LanguageProvider = ({ chosen, children }: { chosen?: Language; children: ReactNode }) => {
  const language = chosen ?? languageFor();
  return <Current.Provider value={speak(language)}>{children}</Current.Provider>;
};

export const useWords = () => useContext(Current);
export const languageNames = Object.fromEntries(Object.entries(languages).map(([id, { name }]) => [id, name])) as Readonly<Record<Language, string>>;
