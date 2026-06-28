// Tell React this is an `act()` environment so state updates flush
// deterministically under the new async test renderer (React 19).
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// Silence the native-driver animation warning and provide stable mocks for
// Expo native modules that have no JS implementation under jest.

// Haptics is a no-op in the test environment — we only assert it is *called*.
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  selectionAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));
