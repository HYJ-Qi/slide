import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  type ChromeAdapterMode,
  DEFAULT_SWIPE_BACK_CONFIG,
  type SwipeBackConfig,
  type SwipeTelemetry,
} from '../swipe-back-kit';

export interface DemoSettings extends SwipeBackConfig {
  chromeMode: ChromeAdapterMode;
  showTelemetry: boolean;
}

const DEFAULT_DEMO_SETTINGS: DemoSettings = {
  ...DEFAULT_SWIPE_BACK_CONFIG,
  chromeMode: 'neutral',
  showTelemetry: true,
};

interface DemoConfigContextValue {
  settings: DemoSettings;
  updateSettings: (patch: Partial<DemoSettings>) => void;
  resetDefaults: () => void;
  telemetry: SwipeTelemetry;
  setTelemetry: (next: SwipeTelemetry) => void;
}

const INITIAL_TELEMETRY: SwipeTelemetry = {
  fsmState: 'IDLE',
  activeEdge: null,
  dragDistance: 0,
  progress: 0,
  velocityX: 0,
  isArmed: false,
  mode: DEFAULT_DEMO_SETTINGS.mode,
};

const DemoConfigContext = createContext<DemoConfigContextValue | null>(null);

export function DemoConfigProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<DemoSettings>(DEFAULT_DEMO_SETTINGS);
  const [telemetry, setTelemetry] = useState<SwipeTelemetry>(INITIAL_TELEMETRY);

  const updateSettings = useCallback((patch: Partial<DemoSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetDefaults = useCallback(() => {
    setSettings(DEFAULT_DEMO_SETTINGS);
  }, []);

  const value = useMemo(
    () => ({
      settings,
      updateSettings,
      resetDefaults,
      telemetry,
      setTelemetry,
    }),
    [settings, updateSettings, resetDefaults, telemetry]
  );

  return (
    <DemoConfigContext.Provider value={value}>
      {children}
    </DemoConfigContext.Provider>
  );
}

export function useDemoConfig(): DemoConfigContextValue {
  const ctx = useContext(DemoConfigContext);
  if (!ctx) {
    throw new Error('useDemoConfig must be used inside DemoConfigProvider');
  }
  return ctx;
}
