import React, { useEffect, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  ChromeProvider,
  ExpoHapticsAdapter,
  ManagedStackAdapter,
  SwipeBackStackContainer,
  type SwipeBackScreenRenderProps,
} from './src/swipe-back-kit';
import { DemoConfigProvider, useDemoConfig } from './src/demo/DemoConfigContext';
import { TelemetryHud } from './src/demo/components/TelemetryHud';
import { ControlHubScreen } from './src/demo/screens/ControlHubScreen';
import { HorizontalGalleryScreen } from './src/demo/screens/HorizontalGalleryScreen';
import { LiquidGlassShowcaseScreen } from './src/demo/screens/LiquidGlassShowcaseScreen';
import { LongArticleScreen } from './src/demo/screens/LongArticleScreen';
import { NestedGuardScreen } from './src/demo/screens/NestedGuardScreen';

function StudioShell() {
  const { settings, setTelemetry } = useDemoConfig();

  const navigation = useMemo(
    () =>
      new ManagedStackAdapter({
        name: 'control-hub',
        title: 'SwipeBack Studio',
      }),
    []
  );

  const haptics = useMemo(() => new ExpoHapticsAdapter(), []);

  useEffect(() => {
    haptics.setEnabled(settings.hapticsEnabled);
  }, [haptics, settings.hapticsEnabled]);

  const renderScreen = ({ route, navigation: nav }: SwipeBackScreenRenderProps) => {
    switch (route.name) {
      case 'long-article':
        return <LongArticleScreen navigation={nav} />;
      case 'horizontal-gallery':
        return <HorizontalGalleryScreen navigation={nav} />;
      case 'glass-showcase':
        return <LiquidGlassShowcaseScreen navigation={nav} />;
      case 'nested-guard':
        return <NestedGuardScreen route={route} navigation={nav} />;
      case 'control-hub':
      default:
        return <ControlHubScreen navigation={nav} />;
    }
  };

  return (
    <ChromeProvider mode={settings.chromeMode}>
      <SwipeBackStackContainer
        navigation={navigation}
        haptics={haptics}
        config={settings}
        renderScreen={renderScreen}
        onTelemetry={setTelemetry}
      />
      <TelemetryHud />
    </ChromeProvider>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <DemoConfigProvider>
          <StatusBar style="auto" />
          <StudioShell />
        </DemoConfigProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
