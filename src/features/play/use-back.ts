import { useCallback, useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';

/** On Android a swipe in from the side goes back, and a finger crossing out a row can start there. The first one just after a touch is let go. */
export function useForgivingBack(): () => void {
  const [touched, forgiven] = [useRef(0), useRef(0)];
  useEffect(() => BackHandler.addEventListener('hardwareBackPress', () => {
    const now = Date.now();
    if (now - touched.current > 700 || now - forgiven.current < 3000) return false;
    forgiven.current = now;
    return true;
  }).remove, []);
  return useCallback(() => { touched.current = Date.now(); }, []);
}
