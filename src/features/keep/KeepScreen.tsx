import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { today } from '../../content/boards';
import { pickFile, saveFile } from '../../lib/file';
import { useTheme } from '../../theme';
import { Banner } from '../../ui/Banner';
import { GrownUp } from '../../ui/GrownUp';
import { Button, Card, Header, Screen, Words } from '../../ui/kit';
import { useWords } from '../../words';
import { dateOf } from '../play/clock';
import { type Found, look, pack, restore } from './backup';

type Game = Extract<Found, { kind: 'game' }>;

/** Saves every player's game to a file and loads one back, so a new phone needs no account. */
export function KeepScreen() {
  const { colours } = useTheme();
  const { w, locale } = useWords();
  const [asking, setAsking] = useState<'save' | Game | null>(null);
  // Not the sentence, because loading a game can change the language.
  const [said, setSaid] = useState<'saved' | 'loaded' | 'wrongFile' | 'newerFile' | 'failed' | null>(null);
  const save = async () => {
    setAsking(null);
    const text = await pack(today()).catch(() => null);
    setSaid(text !== null && (await saveFile(`logic-puzzle-${today()}.json`, text)) ? 'saved' : 'failed');
  };
  const load = async () => {
    setSaid(null);
    const text = await pickFile();
    if (text === null) return;
    const found = look(text);
    if (found.kind === 'game') setAsking(found);
    else setSaid(found.kind === 'newer' ? 'newerFile' : 'wrongFile');
  };
  const swap = async (game: Game) => {
    setAsking(null);
    setSaid((await restore(game)) ? 'loaded' : 'failed');
  };
  return (
    <Screen scroll top={<Header title={w.keep.title} back={() => (router.canGoBack() ? router.back() : router.dismissTo('/settings'))} />}>
      <View style={{ gap: 16, marginTop: 8 }}>
        <Banner mood="asleep" still />
        <Words>{w.keep.why}</Words>
        {said && <Card style={{ backgroundColor: colours.key }}><Words live>{said === 'failed' ? w.failed : w.keep[said]}</Words></Card>}
        <Button label={w.keep.save} onPress={() => { setSaid(null); setAsking('save'); }} />
        <Button quiet label={w.keep.load} onPress={() => { void load(); }} />
      </View>
      {asking === 'save' && <GrownUp title={w.keep.save} about={w.keep.saveAbout} label={w.keep.save} close={() => setAsking(null)} go={() => { void save(); }} />}
      {asking && asking !== 'save' && (
        <GrownUp title={w.keep.loadAsk} label={w.keep.loadIt} warn={w.keep.loadAbout} close={() => setAsking(null)} go={() => { void swap(asking); }}
          about={[w.keep.from(dateOf(locale, asking.saved, { day: 'numeric', month: 'long', year: 'numeric' })), ...asking.players.map(({ id, name, level }) => `•  ${w.keep.who(name.trim() || w.players.nameless(id), level)}`)].join('\n')} />
      )}
    </Screen>
  );
}
