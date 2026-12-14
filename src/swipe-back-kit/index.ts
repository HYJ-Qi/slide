// Layer 1: Core types, pure physics, worklet bridge, conflict registry
export * from './core/types';
export * from './core/physics';
export * from './core/workletBridge';
export * from './core/conflictRegistry';

// Layer 2: Decoupled platform & Apple adapters
export * from './adapters/haptics/HapticsAdapter';
export * from './adapters/surface/BlurTargetContext';
export * from './adapters/surface/LiquidGlassSurface';
export * from './adapters/chrome/ChromeAdapter';
export * from './adapters/navigation/NavigationAdapter';
export * from './adapters/navigation/NativeStackAdapterBlueprint';

// Layer 3: Pluggable visual renderers
export * from './renderers/LiquidGlassEdgeIndicator';
export * from './renderers/transitionStyles';

// Layer 4: Main orchestrating container
export * from './container/SwipeBackStackContainer';
