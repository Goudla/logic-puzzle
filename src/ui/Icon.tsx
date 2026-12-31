import Svg, { Path } from 'react-native-svg';

/** All drawn for this app, on a 24 by 24 grid. */
const paths = {
  back: 'M15 5L8 12L15 19',
  undo: 'M8 5L4 9L8 13M4 9H14A5.5 5.5 0 0 1 14 20H9',
  hint: 'M9 21H15M9.5 17.5V16C7.5 14.8 6 12.7 6 10A6 6 0 0 1 18 10C18 12.7 16.5 14.8 14.5 16V17.5Z',
  ruleOut: 'M4 4L10 10M10 4L4 10M14 14L20 20M20 14L14 20',
  placeOne: 'M12 3V13M8 9.5L12 13.5L16 9.5M5 17H19V21H5Z',
  settings: 'M4 7H13M19 7H20M4 17H5M11 17H20M16 4.5A2.5 2.5 0 1 0 16.01 4.5M8 14.5A2.5 2.5 0 1 0 8.01 14.5',
  day: 'M4 6H20V20H4ZM4 10.5H20M8 3V7M16 3V7',
  wins: 'M7 4H17V9A5 5 0 0 1 7 9ZM7 5.5H4V7A3 3 0 0 0 7 10M17 5.5H20V7A3 3 0 0 1 17 10M12 14V17.5M8.5 20H15.5',
  lock: 'M6 11H18V20H6ZM8.5 11V8A3.5 3.5 0 0 1 15.5 8V11',
  next: 'M9 5L16 12L9 19',
  close: 'M6 6L18 18M18 6L6 18',
  gift: 'M4 11H20V20H4ZM12 11V20M12 11C9 11 7 9.5 7 7.5A2.4 2.4 0 0 1 12 7.5A2.4 2.4 0 0 1 17 7.5C17 9.5 15 11 12 11',
  players: 'M9 11A3.5 3.5 0 1 0 8.99 11M3 20C3 16 5.5 14 9 14S15 16 15 20M16 4.5A3.5 3.5 0 0 1 16 11M18 14.5C20 15.5 21 17.5 21 20',
  pencil: 'M5 19L6 15L16 5L19 8L9 18ZM14 7L17 10',
  add: 'M12 5V19M5 12H19',
  language: 'M12 3A9 9 0 1 0 12.01 3M3 12H21M12 3C8.5 7 8.5 17 12 21M12 3C15.5 7 15.5 17 12 21',
  share: 'M12 15V3M8 7L12 3L16 7M7 11H5V21H19V11H17',
  tick: 'M5 13L10 18L19 7',
} as const;
export type IconName = keyof typeof paths;

export function Icon({ name, size = 24, colour }: { name: IconName; size?: number; colour: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d={paths[name]} stroke={colour} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

/** A life, in whatever shape the theme gives it. An empty one keeps its outline. */
export function Life({ path, full, colour, edge = colour, size = 28 }: { path: string; full: boolean; colour: string; edge?: string; size?: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden><Path d={path} fill={full ? colour : 'none'} stroke={edge} strokeWidth={1.8} strokeLinejoin="round" strokeDasharray={full ? undefined : '2.5 2.5'} /></Svg>;
}
