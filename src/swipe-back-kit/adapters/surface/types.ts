import type { ComponentRef, ReactNode, RefObject } from 'react';
import type { StyleProp, View, ViewStyle } from 'react-native';
import type { GlassSurfaceMode } from '../../core/types';

export interface LiquidGlassSurfaceProps {
  /** Width/height or pill dimensions. */
  width?: number;
  height?: number;
  borderRadius?: number;
  /** True once user drag crosses the commit threshold. */
  isArmed?: boolean;
  /** Active color scheme for glass refraction tint. */
  colorScheme?: 'light' | 'dark';
  /** Surface adapter strategy ('auto' | 'cross-platform' | 'apple-native'). */
  surfaceMode?: GlassSurfaceMode;
  /** Explicit BlurTargetView ref for Android hardware blur (falls back to BlurTargetContext). */
  blurTarget?: RefObject<ComponentRef<typeof View> | null>;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}
