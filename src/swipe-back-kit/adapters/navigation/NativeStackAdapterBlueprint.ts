import type {
  BeforePopGuard,
  NavigationAdapter,
  RouteScreenEntry,
} from '../../core/types';

/**
 * Blueprint Adapter for future Mac/iPhone migration to React Navigation Native Stack
 * (`@react-navigation/native-stack` / `react-native-screens` -> `UINavigationController`)
 * or Expo Router.
 *
 * Migration workflow once Mac + iPhone are available:
 * 1. Install `@react-navigation/native` and `@react-navigation/native-stack` (or `expo-router`).
 * 2. Disable `UINavigationController`'s built-in left-only `gestureEnabled: false` on screens
 *    where our dual-edge `SwipeBackStackContainer` takes over, OR map `pop()` directly to
 *    `navigationRef.goBack()` inside this adapter.
 * 3. Core gesture physics (`core/physics.ts`), haptics (`ExpoHapticsAdapter`), and Apple native
 *    Liquid Glass (`AppleNativeGlassSurface` via `expo-glass-effect`) stay 100% unchanged.
 */
export interface ExternalNavigationHandle {
  canGoBack(): boolean;
  goBack(): void;
  navigate(name: string, params?: Record<string, unknown>): void;
  getRoutes(): readonly { key: string; name: string; params?: Record<string, unknown> }[];
}

export class NativeStackAdapterBlueprint implements NavigationAdapter {
  private guards = new Map<string, BeforePopGuard>();
  private listeners = new Set<() => void>();

  constructor(private readonly handle: ExternalNavigationHandle) {}

  getStack(): readonly RouteScreenEntry[] {
    return this.handle.getRoutes().map((r) => ({
      key: r.key,
      name: r.name,
      title: r.name,
      params: r.params,
    }));
  }

  canGoBack(): boolean {
    return this.handle.canGoBack();
  }

  push(name: string, _title: string, params?: Record<string, unknown>): void {
    this.handle.navigate(name, params);
    this.emit();
  }

  replace(name: string, _title: string, params?: Record<string, unknown>): void {
    this.handle.navigate(name, params);
    this.emit();
  }

  async pop(): Promise<boolean> {
    if (!this.handle.canGoBack()) {
      return false;
    }
    const stack = this.getStack();
    const top = stack[stack.length - 1];
    if (top) {
      const guard = this.guards.get(top.key);
      if (guard && !(await guard())) {
        return false;
      }
      this.guards.delete(top.key);
    }
    this.handle.goBack();
    this.emit();
    return true;
  }

  setBeforePopGuard(routeKey: string, guard: BeforePopGuard | null): void {
    if (guard) {
      this.guards.set(routeKey, guard);
    } else {
      this.guards.delete(routeKey);
    }
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  notifyExternalRouteChange(): void {
    this.emit();
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}
