import {
  type SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { computePredictiveCardTransform } from '../core/physics';
import type {
  ClassicRightEdgeDirection,
  SwipeEdge,
  SwipeStyleMode,
} from '../core/types';

export interface StackTransitionStyleParams {
  mode: SwipeStyleMode;
  predictiveBackEnabled: boolean;
  classicRightEdgeDirection: ClassicRightEdgeDirection;
  activeEdge: SharedValue<SwipeEdge | null>;
  classicProgress: SharedValue<number>;
  indicatorProgress: SharedValue<number>;
  dragDeltaY: SharedValue<number>;
  isGestureActive: SharedValue<boolean>;
  screenWidth: number;
}

/**
 * Computes UI-thread Reanimated styles for the active page, previous underlying page,
 * and dim scrim across both `glass-indicator` (with optional Predictive Back)
 * and `classic-slide` modes.
 */
export function useStackTransitionStyles({
  mode,
  predictiveBackEnabled,
  classicRightEdgeDirection,
  activeEdge,
  classicProgress,
  indicatorProgress,
  dragDeltaY,
  isGestureActive,
  screenWidth,
}: StackTransitionStyleParams) {
  const activePageStyle = useAnimatedStyle(() => {
    const edge = activeEdge.value;

    if (mode === 'classic-slide') {
      const p = classicProgress.value;
      if (p <= 0.001) {
        return {
          transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }],
          borderRadius: 0,
        };
      }
      const moveLeftward =
        edge === 'right' && classicRightEdgeDirection === 'follow-finger';
      const translateX = moveLeftward ? -p * screenWidth : p * screenWidth;
      return {
        transform: [{ translateX }, { translateY: 0 }, { scale: 1 }],
        borderRadius: 0,
      };
    }

    // glass-indicator mode
    if (!predictiveBackEnabled) {
      return {
        transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }],
        borderRadius: 0,
      };
    }

    const p = Math.min(1, indicatorProgress.value);
    if (p <= 0.001) {
      return {
        transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }],
        borderRadius: 0,
      };
    }

    const t = computePredictiveCardTransform(
      p,
      edge,
      dragDeltaY.value,
      screenWidth
    );

    return {
      transform: [
        { translateX: t.translateX },
        { translateY: t.translateY },
        { scale: t.scale },
      ],
      borderRadius: t.borderRadius,
    };
  }, [mode, predictiveBackEnabled, classicRightEdgeDirection, screenWidth]);

  const previousPageStyle = useAnimatedStyle(() => {
    const edge = activeEdge.value;

    if (mode === 'classic-slide') {
      const p = classicProgress.value;
      if (p <= 0.001 && !isGestureActive.value) {
        return {
          transform: [{ translateX: 0 }, { scale: 1 }],
        };
      }
      const moveLeftward =
        edge === 'right' && classicRightEdgeDirection === 'follow-finger';
      const parallax = screenWidth * 0.28 * (1 - p);
      return {
        transform: [
          { translateX: moveLeftward ? parallax : -parallax },
          { scale: 1 },
        ],
      };
    }

    if (!predictiveBackEnabled) {
      return {
        transform: [{ translateX: 0 }, { scale: 1 }],
      };
    }

    const p = Math.min(1, indicatorProgress.value);
    if (p <= 0.001) {
      return {
        transform: [{ translateX: 0 }, { scale: 0.95 }],
      };
    }

    const t = computePredictiveCardTransform(
      p,
      edge,
      dragDeltaY.value,
      screenWidth
    );
    return {
      transform: [{ translateX: 0 }, { scale: t.prevScale }],
    };
  }, [mode, predictiveBackEnabled, classicRightEdgeDirection, screenWidth]);

  const scrimStyle = useAnimatedStyle(() => {
    if (mode === 'classic-slide') {
      const p = classicProgress.value;
      return {
        opacity: p > 0.001 ? 0.26 * (1 - p) : 0,
      };
    }

    if (!predictiveBackEnabled) {
      return { opacity: 0 };
    }

    const p = Math.min(1, indicatorProgress.value);
    if (p <= 0.001) {
      return { opacity: 0 };
    }

    const t = computePredictiveCardTransform(
      p,
      activeEdge.value,
      dragDeltaY.value,
      screenWidth
    );
    return {
      opacity: t.scrimOpacity,
    };
  }, [mode, predictiveBackEnabled, screenWidth]);

  return {
    activePageStyle,
    previousPageStyle,
    scrimStyle,
  };
}
