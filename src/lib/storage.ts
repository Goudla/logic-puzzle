import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ZodType } from 'zod';

/** Everything stays on the device. Anything unreadable is treated as not there. */
export async function load<T>(key: string, shape: ZodType<T>): Promise<T | null> {
  try {
    const text = await AsyncStorage.getItem(key);
    return text === null ? null : shape.parse(JSON.parse(text));
  } catch {
    return null;
  }
}

export async function save(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // A full or blocked store must never stop play.
  }
}

export const forget = (key: string) => AsyncStorage.removeItem(key).catch(() => undefined);

/** Everything kept under keys that pass. */
export async function forgetAll(which: (key: string) => boolean): Promise<void> {
  try {
    await Promise.all((await AsyncStorage.getAllKeys()).filter(which).map((key) => AsyncStorage.removeItem(key)));
  } catch {
    // What can't be removed is never read again.
  }
}

/** Everything under keys that pass, as it is kept. */
export async function loadAll(which: (key: string) => boolean): Promise<Record<string, unknown>> {
  const found = await AsyncStorage.multiGet((await AsyncStorage.getAllKeys()).filter(which));
  return Object.fromEntries(found.flatMap(([key, text]) => { try { return text === null ? [] : [[key, JSON.parse(text)]]; } catch { return []; } }));
}

/** What a swap under way takes the place of. It is there only until the swap is done. */
const SWAP = 'swap.v1';

/** Puts back what was there before a swap that didn't get to its end, because it didn't fit or the game was closed. */
export async function undoSwap(): Promise<void> {
  try {
    const text = await AsyncStorage.getItem(SWAP);
    if (text === null) return;
    const { before, added } = JSON.parse(text) as { before: [string, string][]; added: string[] };
    await AsyncStorage.multiRemove(added);
    await AsyncStorage.multiSet(before);
    await AsyncStorage.removeItem(SWAP);
  } catch {
    // It is tried again the next time the game opens.
  }
}

/** Puts all of this in the place of everything under keys that pass, or nothing of it. False if it doesn't fit. */
export async function replaceAll(which: (key: string) => boolean, all: Readonly<Record<string, unknown>>): Promise<boolean> {
  try {
    const there = (await AsyncStorage.multiGet((await AsyncStorage.getAllKeys()).filter(which))).filter((pair): pair is [string, string] => pair[1] !== null);
    const before = new Map(there);
    await AsyncStorage.setItem(SWAP, JSON.stringify({ before: there, added: Object.keys(all).filter((key) => !before.has(key)) }));
    await AsyncStorage.multiSet(Object.entries(all).map(([key, value]) => [key, JSON.stringify(value)]));
    await AsyncStorage.multiRemove([...before.keys()].filter((key) => !(key in all)));
    await AsyncStorage.removeItem(SWAP);
    return true;
  } catch {
    await undoSwap();
    return false;
  }
}
