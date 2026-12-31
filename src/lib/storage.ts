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
