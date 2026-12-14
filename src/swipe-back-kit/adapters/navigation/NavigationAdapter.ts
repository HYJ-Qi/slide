import type {
  BeforePopGuard,
  NavigationAdapter,
  RouteScreenEntry,
} from '../../core/types';

/**
 * Self-contained managed stack adapter implementing `NavigationAdapter`.
 * Always exposes the full stack (and therefore both active & previous routes)
 * so Predictive Back and Classic Slide can render live underlying screens.
 */
export class ManagedStackAdapter implements NavigationAdapter {
  private stack: RouteScreenEntry[];
  private guards = new Map<string, BeforePopGuard>();
  private listeners = new Set<() => void>();
  private seq = 1;

  constructor(initialRoute: Omit<RouteScreenEntry, 'key'> & { key?: string }) {
    this.stack = [
      {
        ...initialRoute,
        key: initialRoute.key ?? `${initialRoute.name}-0`,
      },
    ];
  }

  getStack(): readonly RouteScreenEntry[] {
    return this.stack;
  }

  canGoBack(): boolean {
    return this.stack.length > 1;
  }

  push(name: string, title: string, params?: Record<string, unknown>): void {
    const key = `${name}-${this.seq++}`;
    this.stack = [...this.stack, { key, name, title, params }];
    this.emit();
  }

  replace(name: string, title: string, params?: Record<string, unknown>): void {
    const key = `${name}-${this.seq++}`;
    const prevTop = this.stack[this.stack.length - 1];
    if (prevTop) {
      this.guards.delete(prevTop.key);
    }
    this.stack = [...this.stack.slice(0, -1), { key, name, title, params }];
    this.emit();
  }

  async pop(_source: 'gesture' | 'button' | 'hardware' = 'gesture'): Promise<boolean> {
    if (this.stack.length <= 1) {
      return false;
    }

    const activeRoute = this.stack[this.stack.length - 1];
    const guard = this.guards.get(activeRoute.key);
    if (guard) {
      const allowed = await guard();
      if (!allowed) {
        return false;
      }
    }

    this.guards.delete(activeRoute.key);
    this.stack = this.stack.slice(0, -1);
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

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}
