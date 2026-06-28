import { StyleSheet } from 'react-native';
import { router, Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts, palette } from '@/theme/tokens';
import { isTablet } from '@/theme/responsive';

// Phone-sized chrome looks tiny on a tablet, so scale the bar up there only.
// IMPORTANT: never pass `height: undefined` to tabBarStyle — React Navigation
// treats it as a real value and collapses the bar. Use defined numbers only.
const TAB_ICON = isTablet ? 28 : 24;
const TAB_LABEL = isTablet ? 15 : 12;

/**
 * Bottom tab navigator — the top-level structure the brief asks for.
 *   - "(practices)" is a route group whose own _layout is a native stack
 *     (List → Detail), so the stack lives *inside* this tab.
 *   - "summary" is a plain screen.
 * State that has to survive crossing between these tabs (completions, ratings)
 * lives in the React Query cache, not in either navigator — see usePractices.
 */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  // Phone: the default bar reserves the *whole* home-indicator inset as bottom
  // padding, which looks too tall — trim it but leave the label clear of the
  // indicator. Tablet: a taller bar with enough room that the label never clips.
  const phoneBottom = Math.max(insets.bottom - 16, 6);
  // Tablet: size the bar from the home-indicator inset up so the icon + label
  // always have room and never clip, regardless of how RN applies the inset.
  const barStyle = isTablet
    ? { height: 74 + insets.bottom, paddingTop: 12, paddingBottom: insets.bottom + 6 }
    : { height: 54 + phoneBottom, paddingTop: 8, paddingBottom: phoneBottom };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.accent,
        tabBarInactiveTintColor: palette.inkMuted,
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.hairline,
          borderTopWidth: StyleSheet.hairlineWidth,
          ...barStyle,
        },
        // lineHeight gives the custom font vertical room so it isn't clipped.
        tabBarLabelStyle: {
          fontFamily: fonts.sansSemibold,
          fontSize: TAB_LABEL,
          lineHeight: TAB_LABEL + 5,
          letterSpacing: 0.2,
        },
      }}
    >
      <Tabs.Screen
        name="(practices)"
        options={{
          title: 'Practices',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'sparkles' : 'sparkles-outline'} size={TAB_ICON} color={color} />
          ),
        }}
        listeners={{
          // Tapping the Practices tab always lands on the list, never the
          // last-opened practice — navigating to the index pops the stack to it.
          tabPress: (e) => {
            e.preventDefault();
            router.navigate('/(tabs)/(practices)');
          },
        }}
      />
      <Tabs.Screen
        name="summary"
        options={{
          title: 'Summary',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'pie-chart' : 'pie-chart-outline'} size={TAB_ICON} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
