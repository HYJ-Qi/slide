import React, { createContext, useContext, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';

export type BlurTargetRef = RefObject<ComponentRef<typeof View> | null>;

const BlurTargetContext = createContext<BlurTargetRef | undefined>(undefined);

export function BlurTargetProvider({
  targetRef,
  children,
}: {
  targetRef: BlurTargetRef;
  children: React.ReactNode;
}) {
  return (
    <BlurTargetContext.Provider value={targetRef}>
      {children}
    </BlurTargetContext.Provider>
  );
}

export function useBlurTarget(): BlurTargetRef | undefined {
  return useContext(BlurTargetContext);
}
