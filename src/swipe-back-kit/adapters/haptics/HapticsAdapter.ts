import * as Haptics from 'expo-haptics';
import type { HapticsAdapter } from '../../core/types';

/**
 * Cross-platform tactile adapter built on `expo-haptics`.
 * On iOS this delegates directly to Apple's `UIImpactFeedbackGenerator` /
 * `UISelectionFeedbackGenerator`; on Android it maps to system vibrator patterns.
 */
export class ExpoHapticsAdapter implements HapticsAdapter {
  private enabled = true;

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  onThresholdEnter(): void {
    if (!this.enabled) {
      return;
    }
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // Ignore on unsupported simulators or web
    }
  }

  onThresholdExit(): void {
    if (!this.enabled) {
      return;
    }
    try {
      void Haptics.selectionAsync();
    } catch {
      // Ignore on unsupported simulators or web
    }
  }

  onCommitBack(): void {
    if (!this.enabled) {
      return;
    }
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // Ignore on unsupported simulators or web
    }
  }
}

export const noopHapticsAdapter: HapticsAdapter = {
  onThresholdEnter: () => {},
  onThresholdExit: () => {},
  onCommitBack: () => {},
};
