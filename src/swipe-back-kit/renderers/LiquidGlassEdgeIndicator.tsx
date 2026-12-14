import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { LiquidGlassCurveSurface } from '../adapters/surface/CrossPlatformGlassSurface';
import { LiquidGlassSurface } from '../adapters/surface/LiquidGlassSurface';
import { computeRubberBandOffset } from '../core/physics';
import type {
  GlassSurfaceMode,
  IndicatorShape,
  SwipeEdge,
} from '../core/types';
import { callOnJS } from '../core/workletBridge';

export interface LiquidGlassEdgeIndicatorProps {
  activeEdge: SharedValue<SwipeEdge | null>;
  dragDistance: SharedValue<number>;
  progress: SharedValue<number>;
  indicatorY: SharedValue<number>;
  isArmed: SharedValue<boolean>;
  isVisible: SharedValue<boolean>;
  screenWidth: number;
  maxPullDistance: number;
  surfaceMode: GlassSurfaceMode;
  indicatorShape: IndicatorShape;
  colorScheme?: 'light' | 'dark';
}

const CIRCLE_SIZE = 54;
const CURVE_WIDTH = 56;
const CURVE_HEIGHT = 172;
const OFFSCREEN_OFFSET = 220;

/**
 * Dual-shape Liquid Glass return indicator:
 * 1. `glass-circle`: Floating circular Apple Liquid Glass return icon following thumb X/Y.
 * 2. `glass-edge-curve`: Android-ergonomic curved side-edge pull-out rendered with Liquid Glass
 *    refraction & specular Bezier rim.
 *
 * Uses `useDerivedValue` for spring pop so numeric scale math never receives an animation
 * descriptor object (avoiding `NaN` transform), and never sets `opacity: 0` on `GlassView`.
 */
export function LiquidGlassEdgeIndicator({
  activeEdge,
  dragDistance,
  progress,
  indicatorY,
  isArmed,
  isVisible,
  screenWidth,
  maxPullDistance,
  surfaceMode,
  indicatorShape,
  colorScheme = 'light',
}: LiquidGlassEdgeIndicatorProps) {
  const [armedUi, setArmedUi] = useState(false);
  const [edgeUi, setEdgeUi] = useState<SwipeEdge>('left');

  useAnimatedReaction(
    () => isArmed.value,
    (next, prev) => {
      if (next !== prev) {
        callOnJS(setArmedUi, next);
      }
    },
    []
  );

  useAnimatedReaction(
    () => activeEdge.value,
    (next, prev) => {
      if (next && next !== prev) {
        callOnJS(setEdgeUi, next);
      }
    },
    []
  );

  const armedScale = useDerivedValue(() => {
    return withSpring(isArmed.value ? 1.14 : 1, {
      damping: 14,
      stiffness: 280,
      mass: 0.65,
    });
  });

  const circleAnimatedStyle = useAnimatedStyle(() => {
    const edge = activeEdge.value;
    const visible = isVisible.value || dragDistance.value > 1;

    if (!visible || !edge || indicatorShape !== 'glass-circle') {
      return {
        transform: [
          { translateX: -OFFSCREEN_OFFSET },
          { translateY: -OFFSCREEN_OFFSET },
          { scaleX: 0.01 },
          { scaleY: 0.01 },
        ],
      };
    }

    const pullOffset = computeRubberBandOffset(
      dragDistance.value,
      maxPullDistance
    );
    const clampedProgress = Math.min(1.25, Math.max(0, progress.value));

    const inwardTravel = Math.min(CIRCLE_SIZE + 38, pullOffset * 0.72 + 12);
    const x =
      edge === 'left'
        ? -CIRCLE_SIZE + inwardTravel
        : screenWidth - inwardTravel;

    const y = indicatorY.value - CIRCLE_SIZE / 2;

    const baseScale = Math.min(1, 0.42 + clampedProgress * 0.58);
    const stretch = isArmed.value ? 0 : Math.min(0.14, clampedProgress * 0.14);
    const pop = armedScale.value;

    const scaleX = (baseScale + stretch) * pop;
    const scaleY = (baseScale - stretch * 0.45) * pop;

    return {
      transform: [
        { translateX: x },
        { translateY: y },
        { scaleX },
        { scaleY },
      ],
    };
  }, [screenWidth, maxPullDistance, indicatorShape]);

  const curveAnimatedStyle = useAnimatedStyle(() => {
    const edge = activeEdge.value;
    const visible = isVisible.value || dragDistance.value > 1;

    if (!visible || !edge || indicatorShape !== 'glass-edge-curve') {
      return {
        transform: [
          { translateX: -OFFSCREEN_OFFSET },
          { translateY: -OFFSCREEN_OFFSET },
          { scaleX: 0.01 },
          { scaleY: 0.01 },
        ],
      };
    }

    const pullOffset = computeRubberBandOffset(
      dragDistance.value,
      maxPullDistance
    );
    const clampedProgress = Math.min(1.25, Math.max(0, progress.value));
    const widthRatio = Math.min(
      1.15,
      Math.max(0.18, (pullOffset / maxPullDistance) * 1.15)
    );
    const pop = isArmed.value ? 1.06 : 1;

    // Keep the flat edge glued precisely to screen edge as scaleX grows from center
    const visualWidth = CURVE_WIDTH * widthRatio * pop;
    const x =
      edge === 'left'
        ? -(CURVE_WIDTH - visualWidth) / 2
        : screenWidth - CURVE_WIDTH + (CURVE_WIDTH - visualWidth) / 2;
    const y = indicatorY.value - CURVE_HEIGHT / 2;

    return {
      transform: [
        { translateX: x },
        { translateY: y },
        { scaleX: widthRatio * pop },
        { scaleY: 0.88 + Math.min(0.14, clampedProgress * 0.12) },
      ],
    };
  }, [screenWidth, maxPullDistance, indicatorShape]);

  const iconAnimatedStyle = useAnimatedStyle(() => {
    const edge = activeEdge.value;
    const clampedProgress = Math.min(1, Math.max(0, progress.value));
    const shiftSign = edge === 'right' ? -1 : 1;
    return {
      transform: [
        { translateX: shiftSign * clampedProgress * 2.5 },
        { scale: isArmed.value ? 1.08 : 0.92 + clampedProgress * 0.1 },
      ],
    };
  }, []);

  const iconColor = colorScheme === 'dark' ? '#FFFFFF' : '#101828';

  if (indicatorShape === 'glass-edge-curve') {
    return (
      <Animated.View
        pointerEvents="none"
        style={[styles.curveContainer, curveAnimatedStyle]}
      >
        <LiquidGlassCurveSurface
          edge={edgeUi}
          width={CURVE_WIDTH}
          height={CURVE_HEIGHT}
          isArmed={armedUi}
          colorScheme={colorScheme}
        >
          <Animated.View style={iconAnimatedStyle}>
            <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
              <Path
                d="M14.5 6L8.5 12L14.5 18"
                stroke={iconColor}
                strokeWidth={armedUi ? 2.8 : 2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Animated.View>
        </LiquidGlassCurveSurface>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.circleContainer, circleAnimatedStyle]}
    >
      <LiquidGlassSurface
        width={CIRCLE_SIZE}
        height={CIRCLE_SIZE}
        borderRadius={CIRCLE_SIZE / 2}
        isArmed={armedUi}
        colorScheme={colorScheme}
        surfaceMode={surfaceMode}
      >
        <Animated.View style={iconAnimatedStyle}>
          <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
            <Path
              d="M14.5 6L8.5 12L14.5 18"
              stroke={iconColor}
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Animated.View>
      </LiquidGlassSurface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  circleContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    overflow: 'visible',
    zIndex: 90,
  },
  curveContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CURVE_WIDTH,
    height: CURVE_HEIGHT,
    overflow: 'visible',
    zIndex: 90,
  },
});
