import { useRef } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import {
  Fraunces_400Regular_Italic,
  Fraunces_600SemiBold,
  Fraunces_700Bold,
} from '@expo-google-fonts/fraunces';
import {
  HankenGrotesk_400Regular,
  HankenGrotesk_500Medium,
  HankenGrotesk_600SemiBold,
  HankenGrotesk_700Bold,
  HankenGrotesk_800ExtraBold,
} from '@expo-google-fonts/hanken-grotesk';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';

import { createQueryClient } from '@/api/queryClient';
import { palette } from '@/theme/tokens';

/**
 * Root layout. Owns the three providers every screen depends on:
 *   - GestureHandlerRootView  (required by react-native-screens / gestures),
 *   - SafeAreaProvider        (notch / rotation-safe insets),
 *   - QueryClientProvider     (the shared cache that is our app state).
 *
 * It also loads the type pairing (Instrument Serif × Hanken Grotesk) before
 * rendering, so no screen ever flashes in the system fallback face.
 *
 * The QueryClient is created once via a ref so a Fast-Refresh never throws away
 * the in-memory cache mid-session.
 */
export default function RootLayout() {
  const queryClient = useRef(createQueryClient()).current;

  const [fontsLoaded] = useFonts({
    Fraunces_600SemiBold,
    Fraunces_700Bold,
    Fraunces_400Regular_Italic,
    HankenGrotesk_400Regular,
    HankenGrotesk_500Medium,
    HankenGrotesk_600SemiBold,
    HankenGrotesk_700Bold,
    HankenGrotesk_800ExtraBold,
  });

  // Hold on the paper ground (not a flash) until the faces are ready.
  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: palette.paper }} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: palette.paper }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.paper } }}>
            <Stack.Screen name="(tabs)" />
          </Stack>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
