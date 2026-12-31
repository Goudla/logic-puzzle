import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

/** The time, fresh enough for anything that counts minutes. */
export function useNow(): number {
  // A screen that was covered for a while looks again as soon as it is back.
  const front = useIsFocused();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, [front]);
  return now;
}

export const hoursAndMinutes = (minutes: number) => (minutes >= 60 ? `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ''}` : `${minutes} min`);
