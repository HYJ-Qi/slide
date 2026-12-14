import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
} from 'react';
import type { PanGesture } from 'react-native-gesture-handler';
import type { AllowedEdges } from './types';

export interface ConflictZoneRegistration {
  id: string;
  /** Optional horizontal region or semantic label for diagnostics. */
  label?: string;
  /** When true, only edge hits outside inner horizontal scrollables trigger back. */
  preferEdgeOnly: boolean;
}

interface SwipeConflictContextValue {
  registerZone: (zone: ConflictZoneRegistration) => () => void;
  getRegisteredZones: () => readonly ConflictZoneRegistration[];
  screenSwipeEnabled: boolean;
  allowedEdgesOverride?: AllowedEdges;
  edgeGestures: PanGesture[];
}

const SwipeConflictContext = createContext<SwipeConflictContextValue>({
  registerZone: () => () => {},
  getRegisteredZones: () => [],
  screenSwipeEnabled: true,
  edgeGestures: [],
});

export interface SwipeConflictProviderProps {
  children: React.ReactNode;
  screenSwipeEnabled?: boolean;
  allowedEdgesOverride?: AllowedEdges;
  edgeGestures?: PanGesture[];
}

export function SwipeConflictProvider({
  children,
  screenSwipeEnabled = true,
  allowedEdgesOverride,
  edgeGestures = [],
}: SwipeConflictProviderProps) {
  const zonesRef = useRef<Map<string, ConflictZoneRegistration>>(new Map());

  const registerZone = useCallback((zone: ConflictZoneRegistration) => {
    zonesRef.current.set(zone.id, zone);
    return () => {
      zonesRef.current.delete(zone.id);
    };
  }, []);

  const getRegisteredZones = useCallback(
    () => Array.from(zonesRef.current.values()),
    []
  );

  const value = useMemo<SwipeConflictContextValue>(
    () => ({
      registerZone,
      getRegisteredZones,
      screenSwipeEnabled,
      allowedEdgesOverride,
      edgeGestures,
    }),
    [
      registerZone,
      getRegisteredZones,
      screenSwipeEnabled,
      allowedEdgesOverride,
      edgeGestures,
    ]
  );

  return (
    <SwipeConflictContext.Provider value={value}>
      {children}
    </SwipeConflictContext.Provider>
  );
}

export function useSwipeBackConflict() {
  return useContext(SwipeConflictContext);
}
