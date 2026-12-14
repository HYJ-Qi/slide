import { scheduleOnRN } from 'react-native-worklets';

/**
 * Dispatches a JS-runtime callback from a Reanimated UI-thread worklet.
 * Uses `scheduleOnRN` from `react-native-worklets` (Reanimated v4+ architecture).
 */
export function callOnJS<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  ...args: TArgs
): void {
  'worklet';
  scheduleOnRN(fn, ...args);
}
