import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, type StyleProp, Text, type TextStyle, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { Icon, type IconName } from './Icon';

type Kind = 'title' | 'heading' | 'body' | 'small' | 'number';
const sizes: Record<Kind, TextStyle> = { title: { fontSize: 34, lineHeight: 40 }, heading: { fontSize: 22, lineHeight: 28 }, body: { fontSize: 17, lineHeight: 24 }, small: { fontSize: 15, lineHeight: 20 }, number: { fontSize: 20, lineHeight: 26 } };

export function Words({ kind = 'body', colour, style, children, live }: { kind?: Kind; colour?: string; style?: StyleProp<TextStyle>; children: ReactNode; live?: boolean }) {
  const { colours, type } = useTheme();
  const face = kind === 'title' || kind === 'heading' ? type.title : kind === 'number' ? type.number : type.body;
  return (
    <Text accessibilityRole={kind === 'title' || kind === 'heading' ? 'header' : undefined} accessibilityLiveRegion={live ? 'polite' : undefined} maxFontSizeMultiplier={1.6}
      style={[sizes[kind], face, { color: colour ?? colours.ink }, style]}>{children}</Text>
  );
}

export function Screen({ children, scroll = false, wide = false, colour }: { children: ReactNode; scroll?: boolean; wide?: boolean; colour?: string }) {
  const { colours } = useTheme();
  const inside: ViewStyle = { flexGrow: 1, width: '100%', maxWidth: wide ? undefined : 700, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 12 };
  return <SafeAreaView style={{ flex: 1, backgroundColor: colour ?? colours.page }}>{scroll ? <ScrollView contentContainerStyle={inside}>{children}</ScrollView> : <View style={[inside, { flex: 1 }]}>{children}</View>}</SafeAreaView>;
}

export function Button({ label, onPress, quiet = false, icon, style }: { label: string; onPress(): void; quiet?: boolean; icon?: IconName; style?: StyleProp<ViewStyle> }) {
  const { colours, type } = useTheme();
  const ink = quiet ? colours.ink : colours.onAction;
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [{ minHeight: 56, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 12, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: quiet ? colours.page : colours.action, borderWidth: quiet ? 2 : 0, borderColor: colours.ink, transform: [{ scale: pressed ? 0.97 : 1 }] }, style]}>
      {icon && <Icon name={icon} colour={ink} />}
      <Text maxFontSizeMultiplier={1.5} style={[type.title, { fontSize: 20, lineHeight: 26, color: ink, textAlign: 'center' }]}>{label}</Text>
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, children }: { icon: IconName; label: string; onPress(): void; children?: ReactNode }) {
  const { colours } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => ({ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
      <Icon name={icon} size={26} colour={colours.ink} />{children}
    </Pressable>
  );
}

/** A card over the whole screen. The rest is out of reach until it closes. */
export function Popup({ children, close }: { children: ReactNode; close(): void }) {
  const { colours } = useTheme();
  return (
    <Modal transparent animationType="fade" onRequestClose={close}>
      <View style={{ flex: 1, justifyContent: 'center', padding: 20 }}>
        <View style={{ position: 'absolute', inset: 0, backgroundColor: colours.ink, opacity: 0.6 }} />
        <View style={{ backgroundColor: colours.page, borderRadius: 28, padding: 22, gap: 16, width: '100%', maxWidth: 460, alignSelf: 'center' }}>{children}</View>
      </View>
    </Modal>
  );
}
