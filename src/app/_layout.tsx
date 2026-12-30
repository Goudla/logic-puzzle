import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useProgress } from '../features/progress';
import { ThemeProvider, useTheme } from '../theme';

export default function Layout() {
  return <GestureHandlerRootView style={{ flex: 1 }}><ThemeProvider><Screens /></ThemeProvider></GestureHandlerRootView>;
}

function Screens() {
  const { fonts, colours, words } = useTheme();
  const [loaded, failed] = useFonts(fonts);
  const { ready, open, settings } = useProgress();
  useEffect(() => { void open(); }, [open]);
  if (!ready || !(loaded || failed)) return null;
  return <Stack screenOptions={{ headerShown: false, title: words.app, contentStyle: { backgroundColor: colours.page }, animation: settings.lessMovement ? 'fade' : 'default' }} />;
}
