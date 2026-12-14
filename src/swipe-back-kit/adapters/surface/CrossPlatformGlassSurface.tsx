import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import type { SwipeEdge } from '../../core/types';
import { useBlurTarget } from './BlurTargetContext';
import {
  GlassCurveOptics,
  GlassInnerOptics,
  GlassOuterHalo,
} from './crossPlatformGlassOptics';
import type { LiquidGlassSurfaceProps } from './types';

/**
 * Crystal-clear cross-platform Liquid Glass material (zero Apple UIKit dependency).
 * Uses real Android hardware backdrop blur (`blurMethod="dimezisBlurView"` + `blurTarget`)
 * paired with isolated `crossPlatformGlassOptics` (Fresnel meniscus, specular crescents,
 * and pure-white luminous outer halo).
 */
export function CrossPlatformGlassSurface({
  width = 54,
  height = 54,
  borderRadius = 27,
  isArmed = false,
  colorScheme = 'light',
  blurTarget,
  children,
  style,
}: LiquidGlassSurfaceProps) {
  const contextBlurTarget = useBlurTarget();
  const effectiveBlurTarget = blurTarget ?? contextBlurTarget;
  const isDark = colorScheme === 'dark';

  const canBlurAndroid = Platform.OS === 'android' && Boolean(effectiveBlurTarget);
  const hasBackdropBlur = Platform.OS === 'ios' || canBlurAndroid;

  const outerBorderColor = isDark
    ? isArmed
      ? 'rgba(255, 255, 255, 0.94)'
      : 'rgba(255, 255, 255, 0.42)'
    : isArmed
      ? 'rgba(15, 23, 42, 0.14)'
      : 'rgba(15, 23, 42, 0.10)';

  const glassBodyTint = isArmed
    ? isDark
      ? hasBackdropBlur
        ? 'rgba(255, 255, 255, 0.14)'
        : 'rgba(42, 48, 64, 0.54)'
      : hasBackdropBlur
        ? 'rgba(255, 255, 255, 0.20)'
        : 'rgba(255, 255, 255, 0.68)'
    : isDark
      ? hasBackdropBlur
        ? 'rgba(22, 28, 42, 0.24)'
        : 'rgba(30, 36, 52, 0.50)'
      : hasBackdropBlur
        ? 'rgba(255, 255, 255, 0.10)'
        : 'rgba(255, 255, 255, 0.56)';

  return (
    <View
      style={[
        styles.shadowShell,
        {
          width,
          height,
          borderRadius,
          shadowColor: isArmed ? '#FFFFFF' : '#000000',
          shadowOpacity: isArmed ? 0.52 : 0.18,
          shadowRadius: isArmed ? 20 : 12,
        },
        style,
      ]}
    >
      <GlassOuterHalo
        width={width}
        height={height}
        borderRadius={borderRadius}
        isArmed={isArmed}
      />

      <View
        style={[
          styles.clipShell,
          {
            borderRadius,
            borderColor: outerBorderColor,
            backgroundColor: glassBodyTint,
          },
        ]}
      >
        {hasBackdropBlur ? (
          <BlurView
            intensity={Platform.OS === 'android' ? 18 : 28}
            blurReductionFactor={3}
            tint="default"
            blurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
            blurTarget={Platform.OS === 'android' ? effectiveBlurTarget : undefined}
            style={StyleSheet.absoluteFill}
          />
        ) : null}

        <GlassInnerOptics
          width={width}
          height={height}
          borderRadius={borderRadius}
          isArmed={isArmed}
          isDark={isDark}
        />

        <View style={styles.contentCenter}>{children}</View>
      </View>
    </View>
  );
}

/**
 * Android-ergonomic curved edge pull-out silhouette rendered with authentic
 * Liquid Glass backdrop blur + Bezier specular refraction rim & white outer halo.
 */
export function LiquidGlassCurveSurface({
  edge,
  width = 56,
  height = 172,
  isArmed = false,
  colorScheme = 'light',
  children,
}: {
  edge: SwipeEdge;
  width?: number;
  height?: number;
  isArmed?: boolean;
  colorScheme?: 'light' | 'dark';
  children?: React.ReactNode;
}) {
  const contextBlurTarget = useBlurTarget();
  const isDark = colorScheme === 'dark';
  const canBlurAndroid = Platform.OS === 'android' && Boolean(contextBlurTarget);
  const pillRadius = width;

  return (
    <View style={[styles.curveRoot, { width, height }]}>
      {/* Clipped translucent blur lens centered in the bulge */}
      <View
        style={[
          styles.curveBlurLens,
          {
            top: height * 0.14,
            bottom: height * 0.14,
            left: edge === 'left' ? -width * 0.35 : 4,
            right: edge === 'right' ? -width * 0.35 : 4,
            borderRadius: pillRadius,
            backgroundColor: isArmed
              ? 'rgba(255, 255, 255, 0.20)'
              : isDark
                ? 'rgba(20, 26, 40, 0.20)'
                : 'rgba(255, 255, 255, 0.12)',
          },
        ]}
      >
        {Platform.OS === 'ios' || canBlurAndroid ? (
          <BlurView
            intensity={Platform.OS === 'android' ? 18 : 26}
            blurReductionFactor={3}
            tint="default"
            blurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
            blurTarget={Platform.OS === 'android' ? contextBlurTarget : undefined}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
      </View>

      <GlassCurveOptics
        edge={edge}
        width={width}
        height={height}
        isArmed={isArmed}
        isDark={isDark}
      />

      <View
        style={[
          styles.curveIconCenter,
          edge === 'left' ? { paddingRight: 6 } : { paddingLeft: 6 },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadowShell: {
    overflow: 'visible',
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  clipShell: {
    flex: 1,
    overflow: 'hidden',
    borderWidth: 0.75,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  contentCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  curveRoot: {
    overflow: 'visible',
    alignItems: 'center',
    justifyContent: 'center',
  },
  curveBlurLens: {
    position: 'absolute',
    overflow: 'hidden',
  },
  curveIconCenter: {
    zIndex: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
