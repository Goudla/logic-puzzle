import { router } from 'expo-router';
import { useState } from 'react';
import { go } from '../../lib/go';
import { useTheme } from '../../theme';
import { GrownUp } from '../../ui/GrownUp';
import { Button, Header, Screen, Words } from '../../ui/kit';
import { languageNames, useWords } from '../../words';
import { nameOf, usePlayers } from '../players/store';
import { useProgress } from '../progress';
import { ShareAsk, useSharing } from '../share/Sharing';
import { SettingRows, Way } from './SettingRows';

export function SettingsScreen() {
  const { colours } = useTheme();
  const { w, language } = useWords();
  const { reset } = useProgress();
  const name = usePlayers(({ list, now }) => nameOf(list, now, w));
  const [asking, setAsking] = useState(false);
  const sharing = useSharing();
  return (
    <Screen scroll top={<Header title={w.settings} back={() => router.dismissTo('/')} />}>
      <Way label={w.you.players} open={() => go('/players')} />
      <Way icon="language" label={w.options.language} now={languageNames[language]} open={() => go('/language')} />
      <SettingRows />
      <Words kind="heading" style={{ marginTop: 28, marginBottom: 4 }}>{w.options.grownUps}</Words>
      <Way label={w.keep.title} open={() => go('/keep')} />
      <Way label={w.share.friend} open={() => sharing.ask('friend')} />
      <Way label={w.share.feedback} open={() => sharing.ask('feedback')} />
      <Way label={w.about.title} open={() => go('/about')} />
      <Words kind="small" colour={colours.quiet} style={{ marginVertical: 20 }}>{w.options.private}</Words>
      <Button quiet label={w.options.over} onPress={() => setAsking(true)} />
      <ShareAsk {...sharing} />
      {asking && <GrownUp title={w.options.overAsk} warn={w.options.overAbout(name)} label={w.options.over} close={() => setAsking(false)} go={() => { reset(); setAsking(false); }} />}
    </Screen>
  );
}
