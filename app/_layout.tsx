// app/_layout.tsx
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useStore } from '../src/store';
import { hasPin } from '../src/services/auth.service';
import { loadVaultIndex } from '../src/services/vault.service';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { setFiles, setFirstLaunch } = useStore();

  useEffect(() => {
    async function bootstrap() {
      const pinExists = await hasPin();
      setFirstLaunch(!pinExists);

      const files = await loadVaultIndex();
      setFiles(files);

      await SplashScreen.hideAsync();
    }
    bootstrap();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="light" backgroundColor="#0A0A0F" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#0A0A0F' },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="setup" />
        <Stack.Screen name="home" />
        <Stack.Screen name="settings" />
      </Stack>
    </GestureHandlerRootView>
  );
}
