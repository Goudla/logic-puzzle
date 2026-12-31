import { PHONE_SIZE, type PlayBoard, isHard, makeLevel, wantedFor } from '../engine/level-path';
import daily from './daily.json';
import { unpack } from './pack';
import levels from './path.json';

const small = levels.small as Readonly<Record<string, string>>;

/** The board of level `n`. A screen too narrow for sizes 9 and 10 gets that level's smaller twin. */
export function levelBoard(n: number, largest: number): PlayBoard {
  const line = largest < wantedFor(n).size ? small[n] : levels.path[n - 1];
  return line ? unpack(line) : makeLevel(n, Math.max(largest, PHONE_SIZE));
}

/** Known without making the board, so the home screen can say so at once. */
export const levelIsHard = (n: number) => isHard(wantedFor(n).levels[0]);

/** The daily opens after this level, so that a new player isn't sent to a large board. */
export const DAILY_FROM = 10;

/** Entry 0 of the daily list. A Monday. Never move it after release. */
export const FIRST_DAY = '2027-01-04';
const DAY = 86_400_000;
const dayNumber = (date: string) => Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${FIRST_DAY}T00:00:00Z`)) / DAY);

/** The date on the player's own calendar. */
export function today(now = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/** The board for a date, or null once the list has run out. */
export function dailyBoard(date: string): PlayBoard | null {
  const line = daily[Math.max(0, dayNumber(date))];
  return line ? unpack(line) : null;
}

/** The last `count` days up to `date`, newest first, none before the first day. */
export function pastDays(date: string, count: number): string[] {
  const from = Math.max(0, dayNumber(date));
  return Array.from({ length: Math.min(count, from + 1) }, (_, i) => new Date(Date.parse(`${FIRST_DAY}T00:00:00Z`) + (from - i) * DAY).toISOString().slice(0, 10));
}
