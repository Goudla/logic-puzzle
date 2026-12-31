import { Linking, Platform, Share } from 'react-native';

/** An iPhone drops a menu that opens while something else is still closing. */
export const settled = () => new Promise<void>((done) => { if (Platform.OS === 'web') done(); else setTimeout(done, 500); });

/** Opens a page in the browser. False if that didn't work. */
export const visit = (page: string): Promise<boolean> => Linking.openURL(page).then(() => true, () => false);

/** Hands words to the device's own share menu. A browser without one gets them on the clipboard. */
export async function shareWords(text: string, link: string): Promise<'shared' | 'copied' | 'no' | 'failed'> {
  try {
    if (Platform.OS !== 'web') {
      await settled();
      await Share.share({ message: `${text}\n${link}` });
      return 'shared';
    }
    if ('share' in navigator) {
      await navigator.share({ text, url: link });
      return 'shared';
    }
    await (navigator as Navigator).clipboard.writeText(`${text}\n${link}`);
    return 'copied';
  } catch (e) {
    // Someone changed their mind.
    return e instanceof Error && e.name === 'AbortError' ? 'no' : 'failed';
  }
}
