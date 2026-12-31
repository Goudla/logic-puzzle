import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { HOME, VERSION } from '../../content/about';
import { go } from '../../lib/go';
import { visit } from '../../lib/share';
import { asName, useTheme } from '../../theme';
import { Banner } from '../../ui/Banner';
import { GrownUp } from '../../ui/GrownUp';
import { Card, Header, Screen, Words } from '../../ui/kit';
import { useWords } from '../../words';
import { Way } from '../settings/SettingRows';

export function AboutScreen() {
  const theme = useTheme();
  const { colours, words } = theme;
  const { w } = useWords();
  const { about, share } = w;
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <Screen scroll top={<Header title={about.title} back={() => (router.canGoBack() ? router.back() : router.dismissTo('/settings'))} />}>
      <View style={{ gap: 16, marginTop: 8 }}>
        <Banner mood="asleep" still />
        <View><Words kind="title" style={asName(theme)}>{words.app}</Words><Words kind="small" colour={colours.quiet}>{about.version(VERSION)}</Words></View>
        <Card><Words kind="heading">{about.privacy}</Words><Words>{about.private}</Words></Card>
        <Card><Words kind="heading">{about.credits}</Words><Words>{about.free}</Words>{words.credits.map((said) => <Words key={said}>{said}</Words>)}</Card>
        <View>
          <Way label={about.licences} open={() => go('/licences')} />
          {failed && <Words live>{w.failed}</Words>}
          <Way label={about.code} open={() => setAsking(true)} />
        </View>
      </View>
      {asking && <GrownUp title={about.code} about={HOME} label={share.open} close={() => setAsking(false)} go={() => { setAsking(false); void visit(HOME).then((went) => setFailed(!went)); }} />}
    </Screen>
  );
}
