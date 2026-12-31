import { useEffect, useState } from 'react';

/** False until `ms` after `on` turned true. */
export function useAfter(on: boolean, ms: number): boolean {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!on) return setDone(false);
    const timer = setTimeout(() => setDone(true), ms);
    return () => clearTimeout(timer);
  }, [on, ms]);
  return done;
}
