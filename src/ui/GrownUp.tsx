import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { useTheme } from '../theme';
import { Button, Popup, Words } from './kit';

/** Stands before anything that can't be taken back or that leaves the app: a sum that a young child won't do in their head. */
export function GrownUp({ title, about, label, go, close }: { title: string; about: string; /** On the button that does it. */ label: string; go(): void; close(): void }) {
  const { colours, type, shape } = useTheme();
  const [[a, b]] = useState(() => [6 + Math.floor(Math.random() * 4), 12 + Math.floor(Math.random() * 7)]);
  const [answer, setAnswer] = useState('');
  const right = Number(answer) === a * b;
  return (
    <Popup title={title} close={close} foot={<>
      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 12, rowGap: 10 }}>
        <Words style={{ width: '100%' }}>A sum for a grown-up:</Words>
        <Words kind="number">{`${a} × ${b} =`}</Words>
        <TextInput value={answer} onChangeText={setAnswer} accessibilityLabel={`${a} times ${b}`} inputMode="numeric" keyboardType="number-pad" maxLength={3} maxFontSizeMultiplier={1.5}
          style={[type.number, { fontSize: 20, width: 100, minHeight: 50, textAlign: 'center', color: colours.ink, backgroundColor: colours.key, borderWidth: shape.edge || 2, borderColor: colours.ink, borderRadius: 16 }]} />
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}><Button quiet off={!right} label={label} onPress={go} style={{ flex: 1.2 }} /><Button label="Cancel" onPress={close} style={{ flex: 1 }} /></View>
    </>}>
      <Words>{about}</Words>
    </Popup>
  );
}
