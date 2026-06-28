import { fireEvent, render } from '@testing-library/react-native';

import { Button } from '@/components/Button';

/**
 * Component test for the shared Button. Covers the contract every call site
 * relies on: it renders its label, it fires onPress, and — importantly — it
 * does NOT fire while loading or disabled (so a slow mutation can't be
 * double-submitted).
 *
 * Note: `render` is async in @testing-library/react-native v14 (it wraps the
 * React 19 async `act`), so each case awaits it.
 */
describe('<Button />', () => {
  it('renders its label and calls onPress when tapped', async () => {
    const onPress = jest.fn();
    const { getByText } = await render(<Button label="Mark complete" onPress={onPress} />);

    fireEvent.press(getByText('Mark complete'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress while loading (prevents double submit)', async () => {
    const onPress = jest.fn();
    const { queryByText, getByTestId } = await render(
      <Button label="Mark complete" onPress={onPress} loading testID="btn" />,
    );

    // Label is swapped for a spinner while loading.
    expect(queryByText('Mark complete')).toBeNull();

    fireEvent.press(getByTestId('btn'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('does not call onPress when disabled', async () => {
    const onPress = jest.fn();
    const { getByText } = await render(<Button label="Save" onPress={onPress} disabled />);

    fireEvent.press(getByText('Save'));
    expect(onPress).not.toHaveBeenCalled();
  });
});
