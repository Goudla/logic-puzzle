import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { go } from '../../lib/go';
import { useTheme } from '../../theme';
import { Banner } from '../../ui/Banner';
import { GrownUp } from '../../ui/GrownUp';
import { Icon } from '../../ui/Icon';
import { Button, Header, Popup, Screen, Tag, Words } from '../../ui/kit';
import { levelsOf, playAs, playAsNew, useProgress } from '../progress';
import { Avatar } from './Avatar';
import { MOST_PLAYERS, nameOf, usePlayers } from './store';

/** Who is playing on this device. */
export function PlayersScreen() {
  const { colours, shape } = useTheme();
  const { list, now, remove } = usePlayers();
  const { settings } = useProgress();
  const still = useReducedMotion() || settings.lessMovement;
  const [levels, setLevels] = useState<Readonly<Record<string, number>>>({});
  const [asking, setAsking] = useState<'add' | 'remove' | null>(null);
  useEffect(() => { void levelsOf(list.map((p) => p.id)).then(setLevels); }, [list]);
  const name = nameOf(list, now);
  const home = () => router.dismissTo('/');
  const levelOf = (id: string) => (levels[id] ? `Level ${levels[id]}` : ' ');
  return (
    <Screen scroll top={<Header title="Who’s playing?" back={() => (router.canGoBack() ? router.back() : home())} />}>
      <View style={{ gap: 12, marginTop: 8 }}>
        <Banner mood="calm" still={still} />
        {list.map((p) => (
          <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={`${nameOf(list, p.id)}, ${levelOf(p.id).trim()}${p.id === now ? ', playing now' : ''}`} onPress={() => { void playAs(p.id).then(home); }}
            style={({ pressed }) => ({ minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: 14, padding: 10, borderRadius: 24, backgroundColor: colours.key, borderWidth: p.id === now ? 3.5 : shape.edge || 2, borderColor: colours.ink, opacity: pressed ? 0.8 : 1 })}>
            <Avatar face={p.face} frame={p.frame} size={64} />
            <View style={{ flex: 1 }}><Words kind="number">{nameOf(list, p.id)}</Words><Words kind="small" colour={colours.quiet}>{levelOf(p.id)}</Words></View>
            {p.id === now ? <Tag>Playing</Tag> : <Icon name="next" colour={colours.ink} />}
          </Pressable>
        ))}
        {list.length < MOST_PLAYERS && <Button quiet icon="add" label="Add a player" onPress={() => setAsking('add')} />}
      </View>
      <Words kind="small" colour={colours.quiet} style={{ marginVertical: 20 }}>Each player has their own levels, settings and things. They stay on this device.</Words>
      {list.length > 1 && <Pressable accessibilityRole="button" onPress={() => setAsking('remove')} style={{ minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' }}><Words style={{ textDecorationLine: 'underline' }}>{`Delete ${name}`}</Words></Pressable>}
      {asking === 'add' && (
        <Popup title="A new player" close={() => setAsking(null)} foot={<View style={{ flexDirection: 'row', gap: 10 }}><Button quiet label="Cancel" onPress={() => setAsking(null)} style={{ flex: 1 }} /><Button label="Add" onPress={() => { setAsking(null); playAsNew(); home(); go('/me'); }} style={{ flex: 1.2 }} /></View>}>
          <Words>{`They start at level 1. ${name}’s game stays safe, and you can change back here.`}</Words>
        </Popup>
      )}
      {asking === 'remove' && <GrownUp title={`Delete ${name}?`} about={`All of ${name}’s levels and things will be gone for good.`} label="Delete" close={() => setAsking(null)} go={() => { setAsking(null); void playAs(list.find((p) => p.id !== now)!.id).then(() => remove(now)); }} />}
    </Screen>
  );
}
