import { getCalendars } from 'expo-localization';

/** The day a week begins on where this phone lives. Sunday is nought. Monday if it doesn't say. */
export const firstWeekday = () => (getCalendars()[0]?.firstWeekday ?? 2) - 1;
