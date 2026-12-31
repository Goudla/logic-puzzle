import { useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

/** What the phone has said since the game was opened. Kept here, because a screen that opens later has to know it too. */
let since: boolean | undefined;
const watching = new Set<() => void>();
let listens = false;

function watch(look: () => void) {
  if (!listens) {
    listens = true;
    AccessibilityInfo.addEventListener('reduceMotionChanged', (less) => { since = less; watching.forEach((one) => one()); });
  }
  watching.add(look);
  return () => { watching.delete(look); };
}
const known = () => since;

/** Whether the phone asks for less movement, also when that is switched while the game is open. */
export function useLessMotion(): boolean {
  const atFirst = useReducedMotion();
  return useSyncExternalStore(watch, known, known) ?? atFirst;
}
