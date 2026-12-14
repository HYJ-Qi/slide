import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isAppleNativeGlassActive } from '../../swipe-back-kit';
import { useDemoConfig } from '../DemoConfigContext';

export function TelemetryHud() {
  const insets = useSafeAreaInsets();
  const { settings, telemetry } = useDemoConfig();

  if (!settings.showTelemetry) {
    return null;
  }

  const nativeGlassActive = isAppleNativeGlassActive(settings.glassSurfaceMode);
  const surfaceLabel = nativeGlassActive
    ? 'Apple GlassView'
    : 'Cross-Platform Glass';

  const statusColor =
    telemetry.fsmState === 'ARMED' || telemetry.fsmState === 'COMMITTING'
      ? '#30D158'
      : telemetry.fsmState === 'TRACKING'
        ? '#0A84FF'
        : '#98A2B3';

  return (
    <View
      pointerEvents="none"
      style={[
        styles.wrapper,
        {
          bottom: Math.max(10, insets.bottom + 8),
        },
      ]}
    >
      <View style={styles.pill}>
        <View style={[styles.dot, { backgroundColor: statusColor }]} />
        <Text style={styles.primaryText} numberOfLines={1}>
          {telemetry.fsmState}
          {telemetry.activeEdge ? ` · ${telemetry.activeEdge.toUpperCase()}` : ''}
          {` · ${Math.round(telemetry.progress * 100)}%`}
          {` · ${telemetry.dragDistance}dp`}
        </Text>
        <View style={styles.divider} />
        <Text style={styles.metaText} numberOfLines={1}>
          {Platform.OS.toUpperCase()} · {surfaceLabel}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 12,
    right: 12,
    alignItems: 'center',
    zIndex: 100,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.86)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    maxWidth: '100%',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 7,
  },
  primaryText: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  divider: {
    width: 1,
    height: 11,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    marginHorizontal: 8,
  },
  metaText: {
    color: '#93C5FD',
    fontSize: 10,
    fontWeight: '600',
  },
});
