import { type ComponentRef, type RefObject, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, View } from 'react-native';

let page: HTMLElement | null = null;
let saidAt = 0;
const TOGETHER = 100;

/** Said by a screen reader, after whatever it is saying now. Browsers read out what appears in a corner nobody sees. */
export function say(text: string) {
  if (!text) return;
  if (Platform.OS !== 'web') return AccessibilityInfo.announceForAccessibilityWithOptions(text, { queue: true });
  if (!page) {
    page = document.createElement('div');
    page.setAttribute('aria-live', 'polite');
    page.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
    document.body.append(page);
  }
  // Whatever is said in the same moment is read out as one, or the last would wipe out the first.
  const all = Date.now() - saidAt < TOGETHER && page.textContent !== text ? `${page.textContent} ${text}` : text;
  saidAt = Date.now();
  // The same words twice are only read out twice when something about them has changed.
  page.textContent = page.textContent === all ? `${all}\u00a0` : all;
}

/** Where a screen reader goes on reading when what it stood on is gone: once this has appeared, or each time `turn` goes up from nought. */
export function useReadFrom(turn = 1): RefObject<ComponentRef<typeof View> | null> {
  const place = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (!turn) return;
    // The page has to be there, and out from under what it replaces.
    const timer = setTimeout(() => {
      if (!place.current) return;
      if (Platform.OS !== 'web') return AccessibilityInfo.sendAccessibilityEvent(place.current, 'focus');
      const element = place.current as unknown as HTMLElement;
      if (element.tabIndex < 0) {
        element.tabIndex = -1;
        element.style.outline = 'none';
      }
      element.focus({ preventScroll: true });
    }, 400);
    return () => clearTimeout(timer);
  }, [turn]);
  return place;
}

/** Whether a screen reader is on. Then nothing may go by before it has been read. */
export function useReader(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    void AccessibilityInfo.isScreenReaderEnabled().then(setOn);
    return AccessibilityInfo.addEventListener('screenReaderChanged', setOn)?.remove;
  }, []);
  return on;
}
