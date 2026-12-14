import React from 'react';
import { AppleNativeGlassSurface } from './AppleNativeGlassSurface';
import { CrossPlatformGlassSurface } from './CrossPlatformGlassSurface';
import type { LiquidGlassSurfaceProps } from './types';

/**
 * Unified Liquid Glass surface selector:
 * - `'cross-platform'`: always uses Expo Blur + Specular Gradient (Android/iOS uniform)
 * - `'apple-native'` / `'auto'`: uses `expo-glass-effect` on iOS 26+, falls back seamlessly
 */
export function LiquidGlassSurface(props: LiquidGlassSurfaceProps) {
  if (props.surfaceMode === 'cross-platform') {
    return <CrossPlatformGlassSurface {...props} />;
  }
  return <AppleNativeGlassSurface {...props} />;
}

export { isAppleNativeGlassActive } from './AppleNativeGlassSurface';
export type { LiquidGlassSurfaceProps } from './types';
