import { Image } from 'expo-image';
import { type FunctionComponent, useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import type { Ending, HeroProps } from './types';

const BEAT = 720;
/** How it takes an ending: when it first moves, how long each face before the last one stays, a jump, and the rest between jumps. */
const ENDING = { start: 300, step: 560, up: 200, fall: 190, rest: 2300 };

/** One way of taking an ending: the faces it makes, the last of which stays, and how high it jumps for its size. */
type Take = { readonly faces: readonly number[]; readonly high: number };
/** `size`, `left` and `top` say how much larger these pictures are than the sitting one, and where in them that one begins, all for its width. */
export type Endings = { readonly size: number; readonly left: number; readonly top: number; readonly takes: Readonly<Record<Ending, Take>> };

/** Takes a board's ending in its own way: a face or two on the way, a jump into the last one, and a smaller jump now and then. */
function Takes({ sit, faces, high, width, size, left, top, still }: Take & Omit<Endings, 'takes'> & { sit: number; width: number; still: boolean }) {
  const last = faces.length - 1;
  // With one face it is still sitting as before when the picture opens. -1 stands for that.
  const [face, setFace] = useState(still ? last : last ? 0 : -1);
  const height = useSharedValue(0);
  useEffect(() => {
    if (still) return setFace(last);
    const { start, step, up, fall, rest } = ENDING;
    const jump = (much: number) => { height.value = withSequence(withTiming(much, { duration: up, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: fall, easing: Easing.in(Easing.quad) })); };
    const timers = faces.slice(1, -1).map((_, i) => setTimeout(() => setFace(i + 1), step * (i + 1)));
    const at = last ? step * last : start;
    timers.push(setTimeout(() => { setFace(last); jump(high); }, at));
    const again = setInterval(() => jump(high * 0.45), rest);
    return () => { timers.forEach(clearTimeout); clearInterval(again); cancelAnimation(height); };
  }, [faces, high, last, still, height]);
  const moving = useAnimatedStyle(() => ({ transform: [{ translateY: -height.value * width }] }));
  return (
    <View aria-hidden testID="takes" style={{ width, height: width }}>
      <Animated.View style={[{ width, height: width }, moving]}>
        {!last && !still && <Image source={sit} transition={0} style={{ position: 'absolute', width, height: width, opacity: face < 0 ? 1 : 0 }} />}
        {faces.map((source, i) => <Image key={source} source={source} transition={0} style={{ position: 'absolute', left: -left * width, top: -top * width, width: size * width, height: size * width, opacity: face === i ? 1 : 0 }} />)}
      </Animated.View>
    </View>
  );
}

/** A whole character from drawn poses. It sits still, sleeps with its eyes shut, and hops when it is happy. Each pose is a drawing of its own: they are swapped and moved along, and never bent, squashed or mirrored. */
export function fromPoses({ sit, jump, glad = sit, shade = true, endings }: { endings?: Endings; sit: number; jump: number; /** On the ground, when it is happy. */ glad?: number; /** On the ground under it. */ shade?: boolean }): FunctionComponent<HeroProps> {
  return function Body({ ending, ...props }) {
    return ending && endings ? <Takes {...endings} {...endings.takes[ending]} sit={sit} width={props.size} still={!!props.still} /> : <Dances {...props} />;
  };
  function Dances({ mood, size, still = false }: HeroProps) {
    const dancing = mood === 'happy' && !still;
    const [beat, setBeat] = useState(0);
    const [up, setUp] = useState(false);
    const height = useSharedValue(0);

    useEffect(() => {
      if (!dancing) return;
      height.value = withSequence(withTiming(0, { duration: 130 }), withTiming(1, { duration: 200, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 200, easing: Easing.in(Easing.quad) }));
      const timers = [setTimeout(() => setUp(true), 150), setTimeout(() => setUp(false), 530), setTimeout(() => setBeat((b) => b + 1), BEAT)];
      return () => timers.forEach(clearTimeout);
    }, [dancing, beat, height]);

    const moving = useAnimatedStyle(() => ({ transform: [{ translateY: -height.value * size * 0.2 }] }));
    const ground = useAnimatedStyle(() => ({ opacity: 0.22 - height.value * 0.1, transform: [{ scale: 1 - height.value * 0.3 }] }));
    const raised = up || (still && mood === 'happy') || mood === 'asleep';
    return (
      <View aria-hidden style={{ width: size, height: size }}>
        {shade && <Animated.View style={[{ position: 'absolute', left: size * 0.16, right: size * 0.16, bottom: -size * 0.02, height: size * 0.09, borderRadius: '50%', backgroundColor: '#000000' }, ground]} />}
        <Animated.View style={[{ width: size, height: size }, moving]}>
          {[...new Set([sit, glad, jump])].map((source) => <Image key={source} source={source} transition={0} style={{ position: 'absolute', width: size, height: size, opacity: source === (raised ? jump : mood === 'happy' ? glad : sit) ? 1 : 0 }} />)}
        </Animated.View>
      </View>
    );
  }
}
