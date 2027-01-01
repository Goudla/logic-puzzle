import { StatusBar } from 'expo-status-bar';
import { type ComponentRef, type ReactNode, type Ref, createContext, useContext, useEffect } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, type StyleProp, Text, type TextStyle, View, type ViewStyle, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { say } from '../lib/say';
import { type Theme, asName, useTheme } from '../theme';
import { useWords } from '../words';
import { Icon, type IconName } from './Icon';
import { useLessMotion } from './less-motion';
import { motion } from './motion';

type Kind = 'title' | 'heading' | 'body' | 'small' | 'number';
const sizes: Record<Kind, TextStyle> = { title: { fontSize: 34, lineHeight: 40 }, heading: { fontSize: 22, lineHeight: 28 }, body: { fontSize: 17, lineHeight: 24 }, small: { fontSize: 15, lineHeight: 20 }, number: { fontSize: 20, lineHeight: 26 } };

/** How many times its size a word may grow. More on a page that scrolls. */
const Largest = createContext(1.6);

export function Words({ kind = 'body', colour, style, children, live, as, maxScale, oneLine, lines }: { /** Cut off after this many. */ lines?: number; /** Looks like a heading without being one. */ as?: 'text'; maxScale?: number; /** Shrinks to fit rather than wrap. */ oneLine?: boolean; kind?: Kind; colour?: string; style?: StyleProp<TextStyle>; children: ReactNode; live?: boolean }) {
  const { colours, type } = useTheme();
  const { locale } = useWords();
  const largest = useContext(Largest);
  const face = kind === 'title' || kind === 'heading' ? type.title : kind === 'number' ? type.number : type.body;
  useSpoken(live ? children : null);
  return (
    <Text accessibilityRole={as !== 'text' && (kind === 'title' || kind === 'heading') ? 'header' : undefined} accessibilityLiveRegion={live ? 'polite' : undefined} accessibilityLanguage={locale} maxFontSizeMultiplier={maxScale ?? largest} {...(oneLine ? { numberOfLines: 1, adjustsFontSizeToFit: true } : { numberOfLines: lines })}
      style={[sizes[kind], face, { color: colour ?? colours.ink }, style]}>{children}</Text>
  );
}

/** iPhones have no live regions, so what changes is said there directly. */
function useSpoken(text: ReactNode) {
  useEffect(() => {
    if (Platform.OS === 'ios' && typeof text === 'string') say(text);
  }, [text]);
}

export function Screen({ children, scroll = false, wide = false, colour, behind, over, top, foot, scrolled }: { /** Lies over the whole page, from edge to edge. */ over?: ReactNode; /** Told when the top of the page goes out of sight, and when it is back. */ scrolled?(away: boolean): void; /** Stays in sight above what scrolls. */ top?: ReactNode; /** Stays in sight below it. */ foot?: ReactNode; /** A picture behind everything, as wide as the screen. */ behind?: ReactNode; children: ReactNode; scroll?: boolean; wide?: boolean; colour?: string }) {
  const { colours } = useTheme();
  const inside: ViewStyle = { flexGrow: 1, width: '100%', maxWidth: wide ? undefined : 700, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 12 };
  return <SafeAreaView style={{ flex: 1, backgroundColor: colour ?? colours.page, overflow: 'hidden' }}>{!colour && <StatusBar style="dark" />}{behind && <View style={{ position: 'absolute', inset: 0 }} pointerEvents="none">{behind}</View>}{top && <View style={[inside, { flexGrow: 0, paddingBottom: 4 }]}>{top}</View>}{scroll ? <ScrollView keyboardShouldPersistTaps="handled" scrollEventThrottle={64} onScroll={scrolled && (({ nativeEvent }) => scrolled(nativeEvent.contentOffset.y > 140))} contentContainerStyle={[inside, { paddingBottom: 32 }]}><Largest.Provider value={2}>{children}</Largest.Provider></ScrollView> : <View style={[inside, { flex: 1 }]}>{children}</View>}{foot && <View style={[inside, { flexGrow: 0, paddingTop: 6 }]}>{foot}</View>}{over}</SafeAreaView>;
}

/** Japanese, Korean and Chinese letters fill their whole square, so they look larger at the same size. */
export const TALL = /[\u3040-\uffff]/;

export function Button({ label, about, tag, onPress, quiet = false, big = false, off = false, icon, style }: { label: string; /** A second, smaller line. */ about?: string; tag?: string; onPress(): void; quiet?: boolean; big?: boolean; off?: boolean; icon?: IconName; style?: StyleProp<ViewStyle> }) {
  const { colours, type, shape } = useTheme();
  const ink = quiet ? colours.ink : colours.onAction;
  return (
    <Pressable accessibilityRole="button" accessibilityLanguage={useWords().locale} accessibilityState={{ disabled: off }} disabled={off} onPress={onPress}
      style={({ pressed }) => [{ minHeight: big ? 72 : 56, borderRadius: big ? 26 : 20, opacity: off ? 0.75 : 1, paddingHorizontal: 12, paddingVertical: 12, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: quiet ? colours.key : colours.action, borderWidth: shape.edge || (quiet ? 2 : 0), borderColor: colours.ink }, raised(shape, colours.ink, pressed), style]}>
      {({ pressed }) => (<>
      {/* A lock stands at the side, so the words stay in the middle. */}
      {icon && <View style={icon === 'lock' ? { position: 'absolute', left: 18, top: 0, bottom: 0, justifyContent: 'center' } : undefined}><Icon name={icon} colour={ink} /></View>}
      <Give pressed={pressed} style={{ alignItems: 'center', flexShrink: 1 }}>
        <Text maxFontSizeMultiplier={big ? (TALL.test(label) ? 1.1 : 1.3) : 1.5} style={[type.title, { fontSize: big ? (TALL.test(label) ? 24 : 27) : 20, lineHeight: big ? 32 : 26, color: ink, textAlign: 'center' }]}>{label}</Text>
        {about && <Words kind="small" colour={ink} style={{ textAlign: 'center' }}>{about}</Words>}
      </Give>
      {/* Stuck on the edge, clear of the words however long they are. */}
      {tag && <View style={{ position: 'absolute', right: 16, bottom: '100%', marginBottom: -15, borderRadius: 12, borderWidth: shape.edge ? 2.5 : 0, borderColor: colours.ink }}><Tag light={!quiet}>{tag}</Tag></View>}
      </>)}
    </Pressable>
  );
}

/** What is on a button gives under the finger and springs back when it is let go. */
export function Give({ pressed, children, style }: { pressed: boolean; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const still = useLessMotion();
  const size = useSharedValue(1);
  useEffect(() => { size.value = still ? 1 : pressed ? withTiming(0.9, { duration: 60 }) : withSpring(1, motion.give); }, [pressed, still, size]);
  const giving = useAnimatedStyle(() => ({ transform: [{ scale: size.value }] }));
  return <Animated.View style={[style, giving]}>{children}</Animated.View>;
}

/** A button with a lift goes down when it is pressed. A flat one gives a little. */
export const raised = ({ lift }: Theme['shape'], ink: string, pressed: boolean): ViewStyle => (lift
  ? { boxShadow: `0px ${pressed ? 0 : lift}px 0px ${ink}`, transform: [{ translateY: pressed ? lift : 0 }] }
  : { transform: [{ scale: pressed ? 0.96 : 1 }] });

/** A layer as wide as the screen under what stands in the middle of it. Never with a percentage: a phone takes that from the page without its padding, and a browser with it. */
export function Wide({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const { width } = useWindowDimensions();
  return <View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, alignItems: 'center' }, style]}><View testID="wide" style={{ flex: 1, width }}>{children}</View></View>;
}

/** What the lowest buttons stand on. It runs to the edges of the screen, whatever is above it. */
export function Panel({ children, style, off = false }: { /** For buttons that stand beside the board instead. */ off?: boolean; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { shape: { panel, edge }, colours } = useTheme();
  const { width } = useWindowDimensions();
  return (
    <View style={style}>
      {panel && !off && (
        <Wide style={{ top: -20, bottom: -400 }}>
          <Svg width={width} height={22} viewBox="0 0 390 22" preserveAspectRatio="none"><Path d="M-4 11C30 3 52 15 92 9S150 5 188 10S262 15 300 8S360 4 396 11V30H-4Z" fill={panel} stroke={colours.ink} strokeWidth={edge + 0.6} /></Svg>
          <View style={{ flex: 1, marginTop: -3, backgroundColor: panel }} />
        </Wide>
      )}
      {children}
    </View>
  );
}

/** The largest words. A look can have them cut out like letters on a sign. */
/** For something that is read out as one, by its label. A browser takes a label only on what has a role, and a phone would add "image" for nothing. */
export const oneThing = Platform.OS === 'web' ? 'image' : undefined;

export function Lettering({ children, size, rounds = 16, fill, heavy = false }: { children: string; size: number; /** With a thicker outline, for words that stand on a drawing. */ heavy?: boolean; /** How many copies make the outline. Small words need fewer. */ rounds?: number; /** Instead of the look's own colour. */ fill?: string }) {
  const theme = useTheme();
  const { colours, shape: { lettering } } = theme;
  const style = { textAlign: 'center', fontSize: size, lineHeight: size * 1.04, ...asName(theme) } as const;
  if (!lettering) return <Words kind="title" maxScale={1.15} colour={colours.onStage} style={style}>{children}</Words>;
  const by = size * (heavy ? 0.085 : 0.055);
  const round = Array.from({ length: rounds }, (_, i) => (i * Math.PI * 2) / rounds).map((a) => [Math.cos(a) * by, Math.sin(a) * by + (Math.sin(a) >= -0.01 ? by * 0.7 : 0)]);
  return (
    <View>
      {round.map(([x, y], i) => <View key={i} aria-hidden style={{ position: 'absolute', left: x, right: -x, top: y }}><Words kind="title" as="text" maxScale={1.15} colour={colours.ink} style={style}>{children}</Words></View>)}
      <Words kind="title" maxScale={1.15} colour={fill ?? lettering} style={style}>{children}</Words>
    </View>
  );
}

export function Tag({ children, light = false }: { children: string; light?: boolean }) {
  const { colours } = useTheme();
  return <View style={{ borderRadius: 10, paddingHorizontal: 9, backgroundColor: light ? colours.key : colours.ink }}><Words kind="small" maxScale={1.4} colour={light ? colours.ink : colours.key}>{children}</Words></View>;
}

export function IconButton({ icon, label, onPress, own = false, off = false }: { /** Nothing there now, but it keeps its place. */ off?: boolean; icon: IconName; label: string; onPress(): void; /** Stands on the page by itself, so a look with outlined buttons draws one. */ own?: boolean }) {
  const { colours, shape } = useTheme();
  const drawn = own && shape.edge > 0;
  return (
    <Pressable accessibilityRole="button" accessibilityLanguage={useWords().locale} accessibilityLabel={label} disabled={off} onPress={onPress} style={({ pressed }) => [{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }, drawn ? { borderRadius: 24, borderWidth: shape.edge, borderColor: colours.ink, backgroundColor: colours.key, opacity: off ? 0.35 : pressed ? 0.8 : 1 } : { opacity: off ? 0.35 : pressed ? 0.6 : 1 }]}>
      {({ pressed }) => <Give pressed={pressed}><Icon name={icon} size={26} colour={colours.ink} /></Give>}
    </Pressable>
  );
}

/** The top of every screen that isn't the board or home. */
export function Header({ title, back, children, before, marks }: { /** Told where the way back stands. */ marks?: Ref<ComponentRef<typeof View>>; title: string; back(): void; /** What stands at the other end. */ children?: ReactNode; /** A small picture before the words. */ before?: ReactNode }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56 }}><View ref={marks} collapsable={false}><IconButton own icon="back" label={useWords().w.back} onPress={back} /></View>{before}<Words kind="heading" style={{ flex: 1 }}>{title}</Words>{children}</View>;
}

/** A sheet of its own on a page. */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colours, shape } = useTheme();
  return <View style={[{ backgroundColor: colours.card, borderRadius: 24, borderWidth: shape.edge, borderColor: colours.ink, padding: 18, gap: 10 }, style]}>{children}</View>;
}

/** A card over the whole screen. The rest is out of reach until it closes. */
export function Popup({ children, close, title, foot }: { /** Stays in sight below what scrolls. */ foot?: ReactNode; children: ReactNode; close(): void; title: string }) {
  const { colours, shape } = useTheme();
  const { w } = useWords();
  return (
    <Modal transparent animationType="fade" onRequestClose={close}>
      <Largest.Provider value={1.6}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'center', padding: 20 }}>
        <Pressable aria-hidden focusable={false} onPress={close} style={{ position: 'absolute', inset: 0, backgroundColor: colours.ink, opacity: 0.6 }} />
        <View role="dialog" aria-label={title} accessibilityViewIsModal style={{ backgroundColor: shape.panel ?? colours.page, borderWidth: shape.edge, borderColor: colours.ink, borderRadius: 28, padding: 22, width: '100%', maxWidth: 460, maxHeight: '100%', alignSelf: 'center' }}>
          <ScrollView persistentScrollbar keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 16, paddingBottom: shape.lift }} alwaysBounceVertical={false}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginRight: -10 }}><Words kind="title" maxScale={1.4} style={{ flex: 1 }}>{title}</Words><IconButton icon="close" label={w.close} onPress={close} /></View>
          {children}
          </ScrollView>
          {foot && <View style={{ gap: 12, paddingTop: 12, paddingBottom: shape.lift }}>{foot}</View>}
        </View>
      </KeyboardAvoidingView>
      </Largest.Provider>
    </Modal>
  );
}
