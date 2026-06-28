import { useWindowDimensions } from 'react-native';

/** Breakpoint above which we treat the device as a tablet / large surface. */
const TABLET_BREAKPOINT = 700;

export type ColumnLayout = {
  numColumns: number;
  isWide: boolean;
  width: number;
};

/**
 * Responsive column count for the list and summary grids.
 *
 * Decision: we use `useWindowDimensions` rather than `Dimensions.addEventListener`
 * on purpose. The hook subscribes and unsubscribes from orientation/resize
 * events internally and is torn down with the component, so there is no manual
 * listener to forget to remove — i.e. no dimension-listener leak, which is one
 * of the most common sources of memory leaks in long-lived RN screens.
 *
 * We branch on the shorter relevant axis (width) so a phone in landscape stays
 * one column while a tablet — in either orientation — gets two.
 */
export function useColumns(): ColumnLayout {
  const { width } = useWindowDimensions();
  const isWide = width >= TABLET_BREAKPOINT;
  return {
    numColumns: isWide ? 2 : 1,
    isWide,
    width,
  };
}
