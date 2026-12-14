import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import type { GlassSurfaceMode } from '../../core/types';
import { CrossPlatformGlassSurface } from './CrossPlatformGlassSurface';
import type { LiquidGlassSurfaceProps } from './types';

interface ExpoGlassEffectModule {
  GlassView?: React.ComponentType<{
    style?: unknown;
    glassEffectStyle?: 'clear' | 'regular' | 'none';
    colorScheme?: 'auto' | 'light' | 'dark';
    tintColor?: string;
    isInteractive?: boolean;
    children?: React.ReactNode;
  }>;
  isLiquidGlassAvailable?: () => boolean;
}

let cachedModule: ExpoGlassEffectModule | null | undefined;

function getExpoGlassModule(): ExpoGlassEffectModule | null {
  if (cachedModule !== undefined) {
    return cachedModule;
  }
  try {
    // Dynamic require avoids runtime issues if native module isn't linked on older builds.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    cachedModule = require('expo-glass-effect') as ExpoGlassEffectModule;
  } catch {
    cachedModule = null;
  }
  return cachedModule;
}

/**
 * Reports whether Apple's native Liquid Glass (`UIVisualEffectView` / `GlassView`)
 * is active for the current platform + mode configuration.
 */
export function isAppleNativeGlassActive(surfaceMode: GlassSurfaceMode = 'auto'): boolean {
  if (surfaceMode === 'cross-platform') {
    return false;
  }
  if (Platform.OS !== 'ios') {
    return false;
  }
  const mod = getExpoGlassModule();
  if (!mod || !mod.GlassView || typeof mod.isLiquidGlassAvailable !== 'function') {
    return false;
  }
  try {
    return mod.isLiquidGlassAvailable();
  } catch {
    return false;
  }
}

/**
 * Apple Native Liquid Glass adapter wrapping `expo-glass-effect` (`GlassView`).
 * Important iOS caveat: Never apply `opacity: 0` on `GlassView` or its ancestors,
 * as UIKit disables the glass refraction shader when opacity hits 0.
 * Falls back transparently to `CrossPlatformGlassSurface` on Android or older iOS.
 */
export function AppleNativeGlassSurface(props: LiquidGlassSurfaceProps) {
  const {
    width = 52,
    height = 52,
    borderRadius = 26,
    isArmed = false,
    colorScheme = 'light',
    surfaceMode = 'auto',
    children,
    style,
  } = props;

  const mod = getExpoGlassModule();
  const canUseNative =
    surfaceMode !== 'cross-platform' &&
    Platform.OS === 'ios' &&
    Boolean(mod?.GlassView) &&
    (typeof mod?.isLiquidGlassAvailable === 'function'
      ? mod.isLiquidGlassAvailable()
      : false);

  if (!canUseNative || !mod?.GlassView) {
    return <CrossPlatformGlassSurface {...props} />;
  }

  const NativeGlassView = mod.GlassView;

  return (
    <View
      style={[
        styles.wrapper,
        {
          width,
          height,
          borderRadius,
        },
        style,
      ]}
    >
      <NativeGlassView
        glassEffectStyle={isArmed ? 'regular' : 'clear'}
        colorScheme={colorScheme}
        isInteractive
        style={[
          styles.nativeGlass,
          {
            borderRadius,
          },
        ]}
      >
        {children}
      </NativeGlassView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
  },
  nativeGlass: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
