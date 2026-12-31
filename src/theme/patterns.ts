export type Pattern = 'plain' | 'dots' | 'slant' | 'back' | 'rings' | 'waves' | 'plus' | 'bars' | 'chevrons' | 'squares';

/** Quiet marks for one 40 by 40 cell. Kept to the corners, so a cross or a piece in the middle stays clear. */
export const patternPaths: Readonly<Record<Pattern, string>> = {
  plain: '',
  dots: 'M7 7h.01M33 7h.01M7 33h.01M33 33h.01M20 20h.01',
  slant: 'M4 12L12 4M4 24L24 4M4 36L36 4M16 36L36 16M28 36L36 28',
  back: 'M36 12L28 4M36 24L16 4M36 36L4 4M24 36L4 16M12 36L4 28',
  rings: 'M10 4a6 6 0 1 0 .01 0M30 24a6 6 0 1 0 .01 0',
  waves: 'M3 10q4.25-5 8.5 0t8.5 0 8.5 0 8.5 0M3 20q4.25-5 8.5 0t8.5 0 8.5 0 8.5 0M3 30q4.25-5 8.5 0t8.5 0 8.5 0 8.5 0',
  plus: 'M9 5v8M5 9h8M31 27v8M27 31h8',
  bars: 'M8 4V36M16 4V36M24 4V36M32 4V36',
  chevrons: 'M6 12l7-6 7 6 7-6 7 6M6 34l7-6 7 6 7-6 7 6',
  squares: 'M5 5h9v9h-9zM26 26h9v9h-9z',
};
