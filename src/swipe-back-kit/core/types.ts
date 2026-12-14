import type { ReactNode } from 'react';

export type SwipeEdge = 'left' | 'right';
export type AllowedEdges = 'both' | 'left' | 'right';
export type SwipeStyleMode = 'glass-indicator' | 'classic-slide';
export type IndicatorShape = 'glass-circle' | 'glass-edge-curve';
export type ClassicRightEdgeDirection = 'follow-finger' | 'always-right';
export type SwipeFsmState =
  | 'IDLE'
  | 'TRACKING'
  | 'ARMED'
  | 'COMMITTING'
  | 'CANCELLING';

export type GlassSurfaceMode = 'auto' | 'cross-platform' | 'apple-native';
export type ChromeAdapterMode = 'neutral' | 'apple-cupertino';

export interface SwipeBackConfig {
  /** Active back gesture visual & interaction mode. */
  mode: SwipeStyleMode;
  /** Visual silhouette in glass-indicator mode: floating circle icon or Android-style curved pull-out. */
  indicatorShape: IndicatorShape;
  /** Which edges can initiate swipe-back navigation. */
  allowedEdges: AllowedEdges;
  /** Touch hit-strip width in dp/pt for edge detection. */
  edgeHitWidth: number;
  /**
   * Inner inset offset (dp) from physical screen edge.
   * Useful on Android phones with OS full-screen gesture navigation (e.g. 24dp)
   * so in-app swipe-back can be tested cleanly without OS interception.
   */
  androidEdgeInsetOffset: number;
  /** Drag distance (dp) required to arm the Liquid Glass indicator. */
  indicatorTriggerDistance: number;
  /** Max visual pull distance (dp) for asymptotic rubber-band damping. */
  indicatorMaxPullDistance: number;
  /** Progress ratio (0..1) required to commit Classic Slide back. */
  classicCommitProgress: number;
  /** Flick velocity threshold (dp/s) to commit quick back swipes. */
  commitVelocityThreshold: number;
  /** Whether active page scales/rounds/shifts to preview underlying page in indicator mode. */
  predictiveBackEnabled: boolean;
  /** Whether threshold-crossing and commit tactile feedback is enabled. */
  hapticsEnabled: boolean;
  /** How right-edge Classic Slide moves the active page. */
  classicRightEdgeDirection: ClassicRightEdgeDirection;
  /** Glass surface implementation selector. */
  glassSurfaceMode: GlassSurfaceMode;
  /** Render translucent edge hit-strip overlays for Android/simulator QA. */
  showDebugEdgeZones: boolean;
}

export const DEFAULT_SWIPE_BACK_CONFIG: SwipeBackConfig = {
  mode: 'glass-indicator',
  indicatorShape: 'glass-circle',
  allowedEdges: 'both',
  edgeHitWidth: 28,
  androidEdgeInsetOffset: 24,
  indicatorTriggerDistance: 88,
  indicatorMaxPullDistance: 140,
  classicCommitProgress: 0.38,
  commitVelocityThreshold: 650,
  predictiveBackEnabled: true,
  hapticsEnabled: true,
  classicRightEdgeDirection: 'follow-finger',
  glassSurfaceMode: 'auto',
  showDebugEdgeZones: true,
};

export interface SwipeTelemetry {
  fsmState: SwipeFsmState;
  activeEdge: SwipeEdge | null;
  dragDistance: number;
  progress: number;
  velocityX: number;
  isArmed: boolean;
  mode: SwipeStyleMode;
}

export type BeforePopGuard = () => boolean | Promise<boolean>;

export interface RouteScreenEntry<TParams = Record<string, unknown>> {
  key: string;
  name: string;
  title: string;
  params?: TParams;
  /** Per-route override to disable swipe back (or restrict edges). */
  swipeEnabled?: boolean;
  allowedEdgesOverride?: AllowedEdges;
}

export interface NavigationAdapter {
  getStack(): readonly RouteScreenEntry[];
  canGoBack(): boolean;
  push(name: string, title: string, params?: Record<string, unknown>): void;
  pop(source?: 'gesture' | 'button' | 'hardware'): Promise<boolean>;
  replace(name: string, title: string, params?: Record<string, unknown>): void;
  setBeforePopGuard(routeKey: string, guard: BeforePopGuard | null): void;
  subscribe(listener: () => void): () => void;
}

export interface HapticsAdapter {
  onThresholdEnter(): void;
  onThresholdExit(): void;
  onCommitBack(): void;
}

export interface ChromeHeaderProps {
  title: string;
  subtitle?: string;
  canGoBack: boolean;
  onPressBack?: () => void;
  rightAccessory?: ReactNode;
}

export interface ChromeCardProps {
  children: ReactNode;
  title?: string;
  footer?: string;
}

export interface ChromeAdapter {
  readonly mode: ChromeAdapterMode;
  readonly displayName: string;
  renderHeader(props: ChromeHeaderProps): ReactNode;
  renderSectionCard(props: ChromeCardProps): ReactNode;
}
