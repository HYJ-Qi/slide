import type { AllowedEdges, SwipeEdge } from './types';

export interface PredictiveCardTransform {
  scale: number;
  borderRadius: number;
  translateX: number;
  translateY: number;
  prevScale: number;
  scrimOpacity: number;
}

/**
 * Determines whether a touch-start X coordinate falls inside an enabled
 * left or right edge trigger band.
 */
export function detectSwipeEdge(
  startX: number,
  screenWidth: number,
  allowedEdges: AllowedEdges,
  edgeHitWidth: number,
  insetOffset: number
): SwipeEdge | null {
  'worklet';
  if (screenWidth <= 0 || edgeHitWidth <= 0) {
    return null;
  }

  const safeInset = Math.max(0, insetOffset);
  const leftMin = safeInset;
  const leftMax = safeInset + edgeHitWidth;
  const rightMin = screenWidth - safeInset - edgeHitWidth;
  const rightMax = screenWidth - safeInset;

  const canLeft = allowedEdges === 'both' || allowedEdges === 'left';
  const canRight = allowedEdges === 'both' || allowedEdges === 'right';

  if (canLeft && startX >= leftMin && startX <= leftMax) {
    return 'left';
  }
  if (canRight && startX >= rightMin && startX <= rightMax) {
    return 'right';
  }
  return null;
}

/**
 * Computes inward drag distance (>= 0) along the active edge's inward direction.
 * Left edge pulls rightward (+X); right edge pulls leftward (-X).
 */
export function computeDirectionalDrag(
  edge: SwipeEdge | null,
  translationX: number
): number {
  'worklet';
  if (!edge) {
    return 0;
  }
  if (edge === 'left') {
    return Math.max(0, translationX);
  }
  return Math.max(0, -translationX);
}

/**
 * Normalized progress for Liquid Glass indicator mode where 1.0 == armed threshold.
 */
export function computeIndicatorProgress(
  dragDistance: number,
  triggerDistance: number
): number {
  'worklet';
  if (triggerDistance <= 0) {
    return 0;
  }
  return Math.max(0, Math.min(1.5, dragDistance / triggerDistance));
}

/**
 * Asymptotic rubber-band curve for smooth Apple-like elastic pull resistance.
 * Approaches maxDistance smoothly without hitting a hard linear wall.
 */
export function computeRubberBandOffset(
  dragDistance: number,
  maxDistance: number
): number {
  'worklet';
  if (dragDistance <= 0 || maxDistance <= 0) {
    return 0;
  }
  const normalized = dragDistance / maxDistance;
  return maxDistance * (1 - Math.exp(-normalized * 1.15));
}

/**
 * Keeps floating Liquid Glass return icon comfortably inside vertical safe bounds
 * while smoothly following the user's thumb Y position.
 */
export function clampIndicatorY(
  touchY: number,
  screenHeight: number,
  safeTop: number,
  safeBottom: number,
  padding: number
): number {
  'worklet';
  const minY = Math.max(0, safeTop + padding);
  const maxY = Math.max(minY, screenHeight - safeBottom - padding);
  return Math.min(maxY, Math.max(minY, touchY));
}

/**
 * Normalized progress (0..1) for Classic Slide transition.
 */
export function computeClassicProgress(
  dragDistance: number,
  screenWidth: number
): number {
  'worklet';
  if (screenWidth <= 0) {
    return 0;
  }
  return Math.max(0, Math.min(1, dragDistance / screenWidth));
}

/**
 * Commit rule for Liquid Glass indicator mode:
 * commits if dragged past triggerDistance OR if flicked inward fast enough
 * (with a 28dp minimum drag guard to avoid accidental micro-taps).
 */
export function shouldCommitIndicatorSwipe(
  dragDistance: number,
  velocityX: number,
  edge: SwipeEdge | null,
  triggerDistance: number,
  velocityThreshold: number
): boolean {
  'worklet';
  if (!edge) {
    return false;
  }
  if (dragDistance >= triggerDistance) {
    return true;
  }
  const inwardVelocity = edge === 'left' ? velocityX : -velocityX;
  return dragDistance >= 28 && inwardVelocity >= velocityThreshold;
}

/**
 * Commit rule for Classic Slide mode.
 */
export function shouldCommitClassicSwipe(
  progress: number,
  velocityX: number,
  edge: SwipeEdge | null,
  commitProgress: number,
  velocityThreshold: number
): boolean {
  'worklet';
  if (!edge) {
    return false;
  }
  if (progress >= commitProgress) {
    return true;
  }
  const inwardVelocity = edge === 'left' ? velocityX : -velocityX;
  return progress >= 0.08 && inwardVelocity >= velocityThreshold;
}

/**
 * Computes Predictive Back card transform values for the active & previous pages.
 * - Active page scales 1.0 -> 0.90, rounds corners 0 -> 28, shifts gently inward,
 *   and follows vertical finger delta slightly (±14dp).
 * - Previous page scales 0.95 -> 1.0 as scrim clears.
 */
export function computePredictiveCardTransform(
  progress: number,
  edge: SwipeEdge | null,
  deltaY: number,
  _screenWidth: number
): PredictiveCardTransform {
  'worklet';
  const clamped = Math.max(0, Math.min(1, progress));
  const eased = 1 - Math.pow(1 - clamped, 1.6);
  const directionSign = edge === 'right' ? -1 : 1;

  const scale = 1 - eased * 0.1;
  const borderRadius = eased * 28;
  const translateX = directionSign * eased * 22;
  const translateY = Math.max(-14, Math.min(14, deltaY * 0.12)) * eased;
  const prevScale = 0.95 + eased * 0.05;
  const scrimOpacity = 0.28 * (1 - eased * 0.85);

  return {
    scale,
    borderRadius,
    translateX,
    translateY,
    prevScale,
    scrimOpacity,
  };
}
