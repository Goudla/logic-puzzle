import { getDocumentAsync } from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';
import { Platform } from 'react-native';
import { settled } from './share';

/** Far more than a full save of every player needs. */
const LARGEST = 4_000_000;

/** Puts a file wherever the person says: the share menu on a phone, the downloads of a browser. False if it couldn't be made. A phone doesn't tell whether someone went through with it. */
export async function saveFile(name: string, text: string): Promise<boolean> {
  try {
    if (Platform.OS === 'web') {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      link.download = name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
      return true;
    }
    // It stays there until the next one. Who it was shared with may still be reading it when the menu has gone.
    const file = new File(Paths.cache, name);
    file.create({ overwrite: true });
    await file.write(text);
    await settled();
    await shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json' });
    return true;
  } catch {
    return false;
  }
}

/** What is in a file the person picks. Null if they didn't pick one, and nothing at all in one that is far too large or can't be read. */
export async function pickFile(): Promise<string | null> {
  try {
    const picked = await getDocumentAsync({ type: ['application/json', 'text/plain', 'application/octet-stream'], copyToCacheDirectory: true });
    await settled();
    const [asset] = picked.assets ?? [];
    if (picked.canceled || !asset) return null;
    if ((asset.size ?? 0) > LARGEST) return '';
    return await (asset.file ? asset.file.text() : new File(asset.uri).text());
  } catch {
    return '';
  }
}
