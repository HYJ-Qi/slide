import React, {
  type ComponentRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BackHandler,
  Platform,
  StyleSheet,
  Text,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import { BlurTargetView } from 'expo-blur';
import {
  GestureDetector,
  type PanGesture,
  type PanGestureConfig,
  useCompetingGestures,
  usePanGesture,
} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurTargetProvider } from '../adapters/surface/BlurTargetContext';
import { SwipeConflictProvider } from '../core/conflictRegistry';
import {
  clampIndicatorY,
  computeClassicProgress,
  computeDirectionalDrag,
  computeIndicatorProgress,
  shouldCommitClassicSwipe,
  shouldCommitIndicatorSwipe,
} from '../core/physics';
import type {
  HapticsAdapter,
  NavigationAdapter,
  RouteScreenEntry,
  SwipeBackConfig,
  SwipeEdge,
  SwipeTelemetry,
} from '../core/types';
import { callOnJS } from '../core/workletBridge';
import { LiquidGlassEdgeIndicator } from '../renderers/LiquidGlassEdgeIndicator';
import { useStackTransitionStyles } from '../renderers/transitionStyles';

export interface SwipeBackScreenRenderProps {
  route: RouteScreenEntry;
  isTop: boolean;
  navigation: NavigationAdapter;
}

export interface SwipeBackStackContainerProps {
  navigation: NavigationAdapter;
  haptics: HapticsAdapter;
  config: SwipeBackConfig;
  renderScreen: (props: SwipeBackScreenRenderProps) => React.ReactNode;
  onTelemetry?: (telemetry: SwipeTelemetry) => void;
  /** Surface theme matching the rendered screens ('light' | 'dark' | 'system'). Defaults to 'light'. */
  appearance?: 'light' | 'dark' | 'system';
}

const IDLE_TELEMETRY = (mode: SwipeBackConfig['mode']): SwipeTelemetry => ({
  fsmState: 'IDLE',
  activeEdge: null,
  dragDistance: 0,
  progress: 0,
  velocityX: 0,
  isArmed: false,
  mode,
});

export function SwipeBackStackContainer({
  navigation,
  haptics,
  config,
  renderScreen,
  onTelemetry,
  appearance = 'light',
}: SwipeBackStackContainerProps) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const systemScheme = useColorScheme();
  const colorScheme: 'light' | 'dark' =
    appearance === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : appearance;
  const blurTargetRef = useRef<ComponentRef<typeof View> | null>(null);

  const [stack, setStack] = useState<readonly RouteScreenEntry[]>(() =>
    navigation.getStack()
  );

  useEffect(() => {
    setStack(navigation.getStack());
    return navigation.subscribe(() => {
      setStack(navigation.getStack());
    });
  }, [navigation]);

  const activeRoute = stack[stack.length - 1];
  const previousRoute = stack.length > 1 ? stack[stack.length - 2] : null;
  const canGoBack = stack.length > 1 && (activeRoute?.swipeEnabled ?? true);
  const effectiveAllowedEdges =
    activeRoute?.allowedEdgesOverride ?? config.allowedEdges;

  // SharedValues driven at 60/120fps on UI thread
  const activeEdge = useSharedValue<SwipeEdge | null>(null);
  const isGestureActive = useSharedValue(false);
  const isAnimatingOut = useSharedValue(false);
  const dragDistance = useSharedValue(0);
  const dragDeltaY = useSharedValue(0);
  const indicatorProgress = useSharedValue(0);
  const classicProgress = useSharedValue(0);
  const indicatorY = useSharedValue(screenHeight * 0.5);
  const isArmed = useSharedValue(false);
  const wasArmed = useSharedValue(false);

  const lastTelemetryEmitRef = useRef(0);

  const resetVisualValues = useCallback(() => {
    isAnimatingOut.value = false;
    isGestureActive.value = false;
    activeEdge.value = null;
    dragDistance.value = 0;
    dragDeltaY.value = 0;
    indicatorProgress.value = 0;
    classicProgress.value = 0;
    isArmed.value = false;
    wasArmed.value = false;
    onTelemetry?.(IDLE_TELEMETRY(config.mode));
  }, [
    activeEdge,
    classicProgress,
    config.mode,
    dragDeltaY,
    dragDistance,
    indicatorProgress,
    isAnimatingOut,
    isArmed,
    isGestureActive,
    onTelemetry,
    wasArmed,
  ]);

  // Reset visual state cleanly whenever top route changes
  useEffect(() => {
    resetVisualValues();
  }, [activeRoute?.key, resetVisualValues]);

  // Handle Android hardware / system back button through NavigationAdapter
  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (navigation.canGoBack()) {
        void navigation.pop('hardware');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [navigation]);

  const emitTelemetry = useCallback(
    (
      fsmState: SwipeTelemetry['fsmState'],
      edge: SwipeEdge | null,
      drag: number,
      prog: number,
      velX: number,
      armed: boolean
    ) => {
      if (!onTelemetry) {
        return;
      }
      const now = Date.now();
      if (fsmState === 'TRACKING' && now - lastTelemetryEmitRef.current < 32) {
        return;
      }
      lastTelemetryEmitRef.current = now;
      onTelemetry({
        fsmState,
        activeEdge: edge,
        dragDistance: Math.round(drag),
        progress: Number(prog.toFixed(2)),
        velocityX: Math.round(velX),
        isArmed: armed,
        mode: config.mode,
      });
    },
    [config.mode, onTelemetry]
  );

  const handleThresholdHaptic = useCallback(
    (armed: boolean) => {
      if (!config.hapticsEnabled) {
        return;
      }
      if (armed) {
        haptics.onThresholdEnter();
      } else {
        haptics.onThresholdExit();
      }
    },
    [config.hapticsEnabled, haptics]
  );

  const handleCommitPop = useCallback(async () => {
    if (config.hapticsEnabled) {
      haptics.onCommitBack();
    }
    const popped = await navigation.pop('gesture');
    if (!popped) {
      isAnimatingOut.value = false;
      isGestureActive.value = false;
      isArmed.value = false;
      wasArmed.value = false;
      indicatorProgress.value = withSpring(0, { damping: 20, stiffness: 260 });
      classicProgress.value = withSpring(0, { damping: 22, stiffness: 280 });
      dragDistance.value = withTiming(0, { duration: 180 });
      dragDeltaY.value = withSpring(0, { damping: 20, stiffness: 260 });
      onTelemetry?.(IDLE_TELEMETRY(config.mode));
    }
  }, [
    classicProgress,
    config.hapticsEnabled,
    config.mode,
    dragDeltaY,
    dragDistance,
    haptics,
    indicatorProgress,
    isAnimatingOut,
    isArmed,
    isGestureActive,
    navigation,
    onTelemetry,
    wasArmed,
  ]);

  const buildPanConfig = useCallback(
    (edge: SwipeEdge): PanGestureConfig => {
      const edgeEnabled =
        canGoBack &&
        (effectiveAllowedEdges === 'both' || effectiveAllowedEdges === edge);
      const inset = Math.max(0, config.androidEdgeInsetOffset);
      const hitWidth = Math.max(16, config.edgeHitWidth);

      return {
        enabled: edgeEnabled,
        hitSlop:
          edge === 'left'
            ? { left: -inset, width: hitWidth }
            : { right: -inset, width: hitWidth },
        maxPointers: 1,
        activeOffsetX: edge === 'left' ? 12 : -12,
        failOffsetX: edge === 'left' ? -8 : 8,
        failOffsetY: [-8, 8],
        onActivate: (e) => {
          'worklet';
          if (isAnimatingOut.value) {
            return;
          }
          isGestureActive.value = true;
          activeEdge.value = edge;
          isArmed.value = false;
          wasArmed.value = false;
          dragDistance.value = 0;
          dragDeltaY.value = 0;
          indicatorProgress.value = 0;
          classicProgress.value = 0;
          indicatorY.value = clampIndicatorY(
            e.absoluteY,
            screenHeight,
            insets.top,
            insets.bottom,
            64
          );
          callOnJS(emitTelemetry, 'TRACKING', edge, 0, 0, 0, false);
        },
        onUpdate: (e) => {
          'worklet';
          if (isAnimatingOut.value || activeEdge.value !== edge) {
            return;
          }

          const drag = computeDirectionalDrag(edge, e.translationX);
          dragDistance.value = drag;
          dragDeltaY.value = e.translationY;
          indicatorY.value = clampIndicatorY(
            e.absoluteY,
            screenHeight,
            insets.top,
            insets.bottom,
            64
          );

          let prog = 0;
          let armed = false;

          if (config.mode === 'classic-slide') {
            prog = computeClassicProgress(drag, screenWidth);
            classicProgress.value = prog;
            armed = prog >= config.classicCommitProgress;
          } else {
            prog = computeIndicatorProgress(
              drag,
              config.indicatorTriggerDistance
            );
            indicatorProgress.value = prog;
            armed = drag >= config.indicatorTriggerDistance;
          }

          isArmed.value = armed;
          if (armed !== wasArmed.value) {
            wasArmed.value = armed;
            callOnJS(handleThresholdHaptic, armed);
          }

          callOnJS(
            emitTelemetry,
            armed ? 'ARMED' : 'TRACKING',
            edge,
            drag,
            prog,
            e.velocityX,
            armed
          );
        },
        onDeactivate: (e) => {
          'worklet';
          if (
            e.canceled ||
            activeEdge.value !== edge ||
            isAnimatingOut.value
          ) {
            return;
          }

          const shouldCommit =
            config.mode === 'classic-slide'
              ? shouldCommitClassicSwipe(
                  classicProgress.value,
                  e.velocityX,
                  edge,
                  config.classicCommitProgress,
                  config.commitVelocityThreshold
                )
              : shouldCommitIndicatorSwipe(
                  dragDistance.value,
                  e.velocityX,
                  edge,
                  config.indicatorTriggerDistance,
                  config.commitVelocityThreshold
                );

          if (shouldCommit) {
            isAnimatingOut.value = true;
            callOnJS(
              emitTelemetry,
              'COMMITTING',
              edge,
              dragDistance.value,
              config.mode === 'classic-slide'
                ? classicProgress.value
                : indicatorProgress.value,
              e.velocityX,
              true
            );

            if (config.mode === 'classic-slide') {
              classicProgress.value = withTiming(
                1,
                { duration: 190 },
                (finished) => {
                  if (finished) {
                    callOnJS(handleCommitPop);
                  }
                }
              );
            } else {
              indicatorProgress.value = withTiming(
                1.1,
                { duration: 90 },
                (finished) => {
                  if (finished) {
                    callOnJS(handleCommitPop);
                  }
                }
              );
            }
          }
        },
        onFinalize: () => {
          'worklet';
          if (activeEdge.value !== edge || isAnimatingOut.value) {
            return;
          }
          isGestureActive.value = false;
          isArmed.value = false;
          wasArmed.value = false;
          callOnJS(
            emitTelemetry,
            'CANCELLING',
            edge,
            dragDistance.value,
            config.mode === 'classic-slide'
              ? classicProgress.value
              : indicatorProgress.value,
            0,
            false
          );

          classicProgress.value = withSpring(0, { damping: 22, stiffness: 280 });
          indicatorProgress.value = withSpring(0, { damping: 20, stiffness: 260 });
          dragDistance.value = withTiming(0, { duration: 180 }, (finished) => {
            if (finished && !isGestureActive.value) {
              activeEdge.value = null;
              callOnJS(emitTelemetry, 'IDLE', null, 0, 0, 0, false);
            }
          });
          dragDeltaY.value = withSpring(0, { damping: 20, stiffness: 260 });
        },
      };
    },
    [
      activeEdge,
      canGoBack,
      classicProgress,
      config.androidEdgeInsetOffset,
      config.classicCommitProgress,
      config.commitVelocityThreshold,
      config.edgeHitWidth,
      config.indicatorTriggerDistance,
      config.mode,
      dragDeltaY,
      dragDistance,
      effectiveAllowedEdges,
      emitTelemetry,
      handleCommitPop,
      handleThresholdHaptic,
      indicatorProgress,
      indicatorY,
      insets.bottom,
      insets.top,
      isAnimatingOut,
      isArmed,
      isGestureActive,
      screenHeight,
      screenWidth,
      wasArmed,
    ]
  );

  const leftPan = usePanGesture(buildPanConfig('left'));
  const rightPan = usePanGesture(buildPanConfig('right'));
  const edgeRaceGesture = useCompetingGestures(leftPan, rightPan);
  const edgeGestures = useMemo<PanGesture[]>(
    () => [leftPan, rightPan],
    [leftPan, rightPan]
  );

  const { activePageStyle, previousPageStyle, scrimStyle } =
    useStackTransitionStyles({
      mode: config.mode,
      predictiveBackEnabled: config.predictiveBackEnabled,
      classicRightEdgeDirection: config.classicRightEdgeDirection,
      activeEdge,
      classicProgress,
      indicatorProgress,
      dragDeltaY,
      isGestureActive,
      screenWidth,
    });

  const showLeftDebug =
    config.showDebugEdgeZones &&
    canGoBack &&
    (effectiveAllowedEdges === 'both' || effectiveAllowedEdges === 'left');
  const showRightDebug =
    config.showDebugEdgeZones &&
    canGoBack &&
    (effectiveAllowedEdges === 'both' || effectiveAllowedEdges === 'right');

  return (
    <GestureDetector gesture={edgeRaceGesture}>
      <View style={styles.root}>
          {/* Screen stack wrapped in BlurTargetView so Android dimezisBlurView blurs live content */}
          <BlurTargetView ref={blurTargetRef} style={styles.blurTargetRoot}>
            {previousRoute ? (
              <Animated.View
                key={`prev-${previousRoute.key}`}
                pointerEvents="none"
                style={[styles.pageLayer, previousPageStyle]}
              >
                <SwipeConflictProvider
                  screenSwipeEnabled={previousRoute.swipeEnabled ?? true}
                  allowedEdgesOverride={previousRoute.allowedEdgesOverride}
                  edgeGestures={edgeGestures}
                >
                  {renderScreen({
                    route: previousRoute,
                    isTop: false,
                    navigation,
                  })}
                </SwipeConflictProvider>
              </Animated.View>
            ) : null}

            {previousRoute ? (
              <Animated.View
                pointerEvents="none"
                style={[styles.scrimLayer, scrimStyle]}
              />
            ) : null}

            {activeRoute ? (
              <Animated.View
                key={`active-${activeRoute.key}`}
                style={[
                  styles.pageLayer,
                  styles.activePageElevation,
                  activePageStyle,
                ]}
              >
                <SwipeConflictProvider
                  screenSwipeEnabled={activeRoute.swipeEnabled ?? true}
                  allowedEdgesOverride={activeRoute.allowedEdgesOverride}
                  edgeGestures={edgeGestures}
                >
                  {renderScreen({
                    route: activeRoute,
                    isTop: true,
                    navigation,
                  })}
                </SwipeConflictProvider>
              </Animated.View>
            ) : null}
          </BlurTargetView>

          {/* Floating Liquid Glass indicator rendered as sibling above BlurTargetView */}
          {config.mode === 'glass-indicator' && canGoBack ? (
            <BlurTargetProvider targetRef={blurTargetRef}>
              <LiquidGlassEdgeIndicator
                activeEdge={activeEdge}
                dragDistance={dragDistance}
                progress={indicatorProgress}
                indicatorY={indicatorY}
                isArmed={isArmed}
                isVisible={isGestureActive}
                screenWidth={screenWidth}
                maxPullDistance={config.indicatorMaxPullDistance}
                surfaceMode={config.glassSurfaceMode}
                indicatorShape={config.indicatorShape}
                colorScheme={colorScheme}
              />
            </BlurTargetProvider>
          ) : null}

          {/* Optional Android / QA edge hit-zone debug strips */}
          {showLeftDebug ? (
            <View
              pointerEvents="none"
              style={[
                styles.debugStrip,
                {
                  left: config.androidEdgeInsetOffset,
                  width: config.edgeHitWidth,
                },
              ]}
            >
              <Text style={styles.debugLabel}>L</Text>
            </View>
          ) : null}

          {showRightDebug ? (
            <View
              pointerEvents="none"
              style={[
                styles.debugStrip,
                {
                  right: config.androidEdgeInsetOffset,
                  width: config.edgeHitWidth,
                },
              ]}
            >
              <Text style={styles.debugLabel}>R</Text>
            </View>
          ) : null}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0B1220',
    overflow: 'hidden',
  },
  blurTargetRoot: {
    flex: 1,
    backgroundColor: '#0B1220',
    overflow: 'hidden',
  },
  pageLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F5F7FA',
    overflow: 'hidden',
  },
  activePageElevation: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 14,
  },
  scrimLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000000',
  },
  debugStrip: {
    position: 'absolute',
    top: 110,
    bottom: 90,
    backgroundColor: 'rgba(10, 132, 255, 0.08)',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(10, 132, 255, 0.36)',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 10,
    zIndex: 80,
  },
  debugLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(10, 132, 255, 0.85)',
  },
});
