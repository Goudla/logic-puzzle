import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { go } from '../../lib/go';
import { say, useReadFrom } from '../../lib/say';
import { useTheme } from '../../theme';
import { Banner } from '../../ui/Banner';
import { GrownUp } from '../../ui/GrownUp';
import { Icon } from '../../ui/Icon';
import { Button, Header, Popup, Screen, Tag, Words } from '../../ui/kit';
import { levelsOf, playAs, playAsNew, useProgress } from '../progress';
import { useWords } from '../../words';
import { Avatar } from './Avatar';
import { MOST_PLAYERS, nameOf, usePlayers } from './store';

/** Who is playing on this device. */
export function PlayersScreen() {
  const { colours, shape } = useTheme();
  const { w } = useWords();
  const { list, now, remove } = usePlayers();
  const { settings } = useProgress();
  const still = useReducedMotion() || settings.lessMovement;
  const [levels, setLevels] = useState<Readonly<Record<string, number>>>({});
  const [asking, setAsking] = useState<'add' | 'remove' | null>(null);
  const [gone, setGone] = useState(0);
  const nowPlaying = useReadFrom(gone);
  useEffect(() => { void levelsOf(list.map((p) => p.id)).then(setLevels); }, [list]);
  const name = nameOf(list, now, w);
  const home = () => router.dismissTo('/');
  const levelOf = (id: string) => (levels[id] ? w.level(levels[id]) : ' ');
  return (
    <Screen scroll top={<Header title={w.players.title} back={() => (router.canGoBack() ? router.back() : home())} />}>
      <View style={{ gap: 12, marginTop: 8 }}>
        <Banner mood="calm" still={still} />
        {list.map((p) => (
          <Pressable key={p.id} ref={p.id === now ? nowPlaying : undefined} accessibilityRole="button" accessibilityLabel={[nameOf(list, p.id, w), levelOf(p.id).trim(), p.id === now && w.players.playingNow].filter(Boolean).join(', ')} onPress={() => { void playAs(p.id).then(home); }}
            style={({ pressed }) => ({ minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: 14, padding: 10, borderRadius: 24, backgroundColor: colours.key, borderWidth: p.id === now ? 3.5 : shape.edge || 2, borderColor: colours.ink, opacity: pressed ? 0.8 : 1 })}>
            <Avatar face={p.face} frame={p.frame} size={64} />
            <View style={{ flex: 1 }}><Words kind="number">{nameOf(list, p.id, w)}</Words><Words kind="small" colour={colours.quiet}>{levelOf(p.id)}</Words></View>
            {p.id === now ? <Tag>{w.players.playing}</Tag> : <Icon name="next" colour={colours.ink} />}
          </Pressable>
        ))}
        {list.length < MOST_PLAYERS && <Button quiet icon="add" label={w.players.add} onPress={() => setAsking('add')} />}
      </View>
      <Words kind="small" colour={colours.quiet} style={{ marginVertical: 20 }}>{w.players.own}</Words>
      {list.length > 1 && <Pressable accessibilityRole="button" onPress={() => setAsking('remove')} style={{ minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' }}><Words style={{ textDecorationLine: 'underline' }}>{w.players.remove(name)}</Words></Pressable>}
      {asking === 'add' && (
        <Popup title={w.players.fresh} close={() => setAsking(null)} foot={<View style={{ flexDirection: 'row', gap: 10 }}><Button quiet label={w.cancel} onPress={() => setAsking(null)} style={{ flex: 1 }} /><Button label={w.players.addIt} onPress={() => { setAsking(null); playAsNew(); home(); go('/me'); }} style={{ flex: 1.2 }} /></View>}>
          <Words>{w.players.freshAbout(name)}</Words>
        </Popup>
      )}
      {asking === 'remove' && <GrownUp title={w.players.removeAsk(name)} warn={w.players.removeAbout(name)} label={w.players.removeIt} close={() => setAsking(null)} go={() => { const next = list.find((p) => p.id !== now)!.id; setAsking(null); void playAs(next).then(() => { remove(now); setGone((n) => n + 1); say(w.players.removed(name, nameOf(list, next, w))); }); }} />}
    </Screen>
  );
}
