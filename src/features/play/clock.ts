/** Seconds as a clock shows them. */
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** A calendar date, written the way the player's language writes them. */
export const dateOf = (locale: string, date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
/** The same at the top of something. Many languages write days and months small, but not there. */
export const headingOf: typeof dateOf = (...date) => dateOf(...date).replace(/^./u, (first) => first.toLocaleUpperCase());
