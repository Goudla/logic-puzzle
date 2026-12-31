import { useEffect, useState } from 'react';

/** False until `ms` after `on` turned true, and again after `since` changes. */
export function useAfter(on: boolean, ms: number, since?: unknown): boolean {
  const [done, setDone] = useState(false);
  useEffect(() => {
    setDone(false);
    if (!on) return;
    const timer = setTimeout(() => setDone(true), ms);
    return () => clearTimeout(timer);
  }, [on, ms, since]);
  return done;
}
