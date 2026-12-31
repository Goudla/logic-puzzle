import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

let page: HTMLElement | null = null;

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
  page.textContent = text;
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
