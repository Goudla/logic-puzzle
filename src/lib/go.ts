import { type Href, router } from 'expo-router';

const SAME = 600;
let last = 0;

/** Opens a screen. A second press of an eager finger doesn't open it twice. */
export function go(where: Href) {
  if (Date.now() - last < SAME) return;
  last = Date.now();
  router.push(where);
}
