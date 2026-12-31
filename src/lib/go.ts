import { type Href, router } from 'expo-router';

const SAME = 600;
let last = { where: '', at: 0 };

/** Opens a screen. A second press of an eager finger doesn't open it twice, and a quick press on what has just opened still counts. */
export function go(where: Href) {
  const key = JSON.stringify(where);
  if (key === last.where && Date.now() - last.at < SAME) return;
  last = { where: key, at: Date.now() };
  router.push(where);
}
