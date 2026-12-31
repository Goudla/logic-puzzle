import { useFonts } from 'expo-font';
import { Asset } from 'expo-asset';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { usePlayers } from '../features/players/store';
import { Slipping } from '../features/prizes/Slipping';
import { useProgress } from '../features/progress';
import { useMusic } from '../lib/music';
import { undoSwap } from '../lib/storage';
import { ThemeProvider, useTheme } from '../theme';
import { motion } from '../ui/motion';
import { LanguageProvider, useWords } from '../words';

/** Since iOS 26 a swipe anywhere goes back, which would end a drag across the board by leaving it. Home is a button. */
const boards = ['play/[level]', 'daily/[date]', 'learn'];

export default function Layout() {
  const chosen = useProgress((p) => p.settings.language);
  return <GestureHandlerRootView style={{ flex: 1 }}><LanguageProvider chosen={chosen}><Themed /></LanguageProvider></GestureHandlerRootView>;
}

function Themed() {
  const { language, locale } = useWords();
  // A browser picks a voice, and the shapes of some letters, by this.
  useEffect(() => { if (Platform.OS === 'web') document.documentElement.lang = locale; }, [locale]);
  return <ThemeProvider language={language}><Screens /></ThemeProvider>;
}

function Screens() {
  const { fonts, colours, words, pictures, statusBar, music } = useTheme();
  const [drawn, setDrawn] = useState(!pictures.length);
  // A picture that can't be fetched ahead still loads later, so nothing waits for it for good.
  useEffect(() => { void Asset.loadAsync([...pictures]).catch(() => undefined).then(() => setDrawn(true)); }, [pictures]);
  const [loaded, failed] = useFonts(fonts);
  const { ready, open, settings } = useProgress();
  // Who is playing comes first, because everything else is kept under them.
  useEffect(() => { void undoSwap().then(usePlayers.getState().open).then(open); }, [open]);
  useMusic(music, ready && settings.music);
  if (!ready || !drawn || !(loaded || failed)) return null;
  return (
    // Android fades one screen out while the next fades in, so for a moment this shows through both.
    <View style={{ flex: 1, backgroundColor: colours.page }}>
    <StatusBar style={statusBar} />
    <Stack screenOptions={{ headerShown: false, title: words.app, contentStyle: { backgroundColor: colours.page }, animation: 'fade', animationDuration: motion.screens }}>
      {boards.map((name) => <Stack.Screen key={name} name={name} options={{ gestureEnabled: false, contentStyle: { backgroundColor: colours.table } }} />)}
    </Stack>
    <Slipping />
    </View>
  );
}
