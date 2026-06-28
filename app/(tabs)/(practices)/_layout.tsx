import { Stack } from 'expo-router';

import { fonts, palette } from '@/theme/tokens';
import { rf } from '@/theme/responsive';

/**
 * Ensures the List (index) is always the root of this stack — so opening a
 * Detail (even via a deep link) keeps the List beneath it, and "back" always has
 * somewhere to go.
 */
export const unstable_settings = {
  initialRouteName: 'index',
};

/**
 * Native stack nested inside the Practices tab: List (index) → Detail ([id]).
 * Header styling is set once here so both screens share it. (Tapping the
 * Practices tab resets to the List — see the tabPress listener in the tabs layout.)
 */
export default function PracticesStackLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: palette.paper },
        headerShadowVisible: false,
        headerTintColor: palette.ink,
        headerTitleStyle: { fontFamily: fonts.serif, fontSize: rf(20), color: palette.ink },
        contentStyle: { backgroundColor: palette.paper },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="[id]" options={{ title: '', headerBackTitle: 'Practices' }} />
    </Stack>
  );
}
