import { type ComponentRef, useRef, useState } from 'react';
import { TextInput, View, useWindowDimensions } from 'react-native';
import { say } from '../lib/say';
import { useTheme } from '../theme';
import { useWords } from '../words';
import { Button, Popup, Words } from './kit';

const from = (least: number, many: number) => least + Math.floor(Math.random() * many);
/** Beyond the tables a child learns by heart. */
const sum = () => [from(6, 4), from(13, 7)] as const;

/** Stands before anything that can't be taken back or that leaves the app: a sum that a young child won't do in their head. A wrong answer brings another one, so trying numbers doesn't help. */
export function GrownUp({ title, about, warn, label, go, close }: { title: string; about?: string; /** What can't be taken back. It never scrolls out of sight. */ warn?: string; /** On the button that does it. */ label: string; go(): void; close(): void }) {
  const { colours, type, shape } = useTheme();
  const { w } = useWords();
  const [[a, b], setSum] = useState(sum);
  const [answer, setAnswer] = useState('');
  const [missed, setMissed] = useState(false);
  const box = useRef<ComponentRef<typeof TextInput>>(null);
  const { height, fontScale } = useWindowDimensions();
  // With large words or on a short phone only the buttons stay fixed, or the keyboard would push them away. Then what has to be done comes first, and what scrolls is the rest.
  const tight = fontScale > 1.2 || height < 700;
  const right = Number(answer) === a * b;
  const miss = () => {
    const [c, d] = sum();
    setSum([c, d]);
    setAnswer('');
    setMissed(true);
    say(`${w.sum.wrong} ${w.sum.label(c, d)}`);
    // The button that was pressed goes off again, and would take the place in the page with it.
    box.current?.focus();
  };
  const typed = (text: string) => {
    if (Number(text) === a * b) say(w.sum.right(label));
    else if (text.length >= String(a * b).length) return miss();
    setAnswer(text);
    if (text) setMissed(false);
  };
  const answered = () => (right ? go() : miss());
  const warning = warn && <Words style={type.number}>{warn}</Words>;
  const ask = (
    <>
      {!tight && warning}
      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 12, rowGap: 8 }}>
        <Words style={{ width: '100%', minHeight: tight ? 48 * Math.min(fontScale, 1.6) : undefined }}>{missed ? w.sum.wrong : w.sum.ask}</Words>
        <Words kind="number">{`${a} × ${b} =`}</Words>
        <TextInput ref={box} blurOnSubmit={false} value={answer} onChangeText={typed} onSubmitEditing={() => { if (answer) answered(); }} accessibilityLabel={w.sum.label(a, b)} inputMode="numeric" keyboardType="number-pad" maxLength={3} maxFontSizeMultiplier={1.5}
          style={[type.number, { fontSize: 20, width: 100, minHeight: 50, textAlign: 'center', color: colours.ink, backgroundColor: colours.key, borderWidth: shape.edge || 2, borderColor: colours.ink, borderRadius: 16 }]} />
      </View>
    </>
  );
  return (
    <Popup title={title} close={close} foot={<>
      {!tight && ask}
      {/* The safe way out is the strong one until the sum is right. */}
      <View style={{ flexDirection: 'row', gap: 10 }}><Button quiet={!right} off={answer.length < 2} label={label} onPress={answered} style={{ flex: 1.2 }} /><Button quiet={right} label={w.cancel} onPress={close} style={{ flex: 1 }} /></View>
    </>}>
      {tight && ask}
      {tight && warning}
      {about && <Words>{about}</Words>}
    </Popup>
  );
}
