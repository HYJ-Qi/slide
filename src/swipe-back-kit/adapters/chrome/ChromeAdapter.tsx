import React, { createContext, useContext, useMemo } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import type {
  ChromeAdapter,
  ChromeAdapterMode,
  ChromeCardProps,
  ChromeHeaderProps,
} from '../../core/types';
import { LiquidGlassSurface } from '../surface/LiquidGlassSurface';

function BackChevronIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15 5L8 12L15 19"
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/**
 * Cross-platform neutral UI chrome (no Apple UIKit visual conventions).
 */
function NeutralHeader({
  title,
  subtitle,
  canGoBack,
  onPressBack,
  rightAccessory,
}: ChromeHeaderProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.neutralHeader, { paddingTop: insets.top + 8 }]}>
      <View style={styles.headerRow}>
        <View style={styles.headerSideLeft}>
          {canGoBack && onPressBack ? (
            <Pressable
              onPress={onPressBack}
              hitSlop={10}
              style={({ pressed }) => [
                styles.neutralBackBtn,
                pressed && styles.pressedFade,
              ]}
            >
              <BackChevronIcon color="#1D2939" />
              <Text style={styles.neutralBackLabel}>Back</Text>
            </Pressable>
          ) : (
            <View style={styles.brandBadge}>
              <Text style={styles.brandBadgeText}>CORE</Text>
            </View>
          )}
        </View>

        <View style={styles.headerCenter}>
          <Text style={styles.neutralTitle} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.neutralSubtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View style={styles.headerSideRight}>{rightAccessory}</View>
      </View>
    </View>
  );
}

function NeutralSectionCard({ children, title, footer }: ChromeCardProps) {
  return (
    <View style={styles.neutralSectionWrap}>
      {title ? <Text style={styles.neutralSectionTitle}>{title}</Text> : null}
      <View style={styles.neutralCard}>{children}</View>
      {footer ? <Text style={styles.sectionFooter}>{footer}</Text> : null}
    </View>
  );
}

/**
 * Apple Cupertino / iOS 26 Liquid Glass Chrome Adapter.
 * Swapping `chromeMode` from 'neutral' to 'apple-cupertino' changes the app's
 * chrome shell to Apple-native proportions & Liquid Glass back pill with zero
 * changes to business screens or gesture physics.
 */
function AppleCupertinoHeader({
  title,
  subtitle,
  canGoBack,
  onPressBack,
  rightAccessory,
}: ChromeHeaderProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.appleHeader, { paddingTop: insets.top + 6 }]}>
      <View style={styles.headerRow}>
        <View style={styles.headerSideLeft}>
          {canGoBack && onPressBack ? (
            <Pressable
              onPress={onPressBack}
              hitSlop={10}
              style={({ pressed }) => [pressed && styles.pressedScale]}
            >
              <LiquidGlassSurface
                width={38}
                height={38}
                borderRadius={19}
                surfaceMode="auto"
              >
                <BackChevronIcon color="#007AFF" />
              </LiquidGlassSurface>
            </Pressable>
          ) : (
            <View style={styles.appleBadge}>
              <Text style={styles.appleBadgeText}>iOS</Text>
            </View>
          )}
        </View>

        <View style={styles.headerCenter}>
          <Text style={styles.appleTitle} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.appleSubtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View style={styles.headerSideRight}>{rightAccessory}</View>
      </View>
    </View>
  );
}

function AppleCupertinoSectionCard({ children, title, footer }: ChromeCardProps) {
  return (
    <View style={styles.appleSectionWrap}>
      {title ? (
        <Text style={styles.appleSectionTitle}>{title.toUpperCase()}</Text>
      ) : null}
      <View style={styles.appleCard}>{children}</View>
      {footer ? <Text style={styles.sectionFooter}>{footer}</Text> : null}
    </View>
  );
}

export const neutralChromeAdapter: ChromeAdapter = {
  mode: 'neutral',
  displayName: 'Cross-Platform Neutral',
  renderHeader: (props) => <NeutralHeader {...props} />,
  renderSectionCard: (props) => <NeutralSectionCard {...props} />,
};

export const appleCupertinoChromeAdapter: ChromeAdapter = {
  mode: 'apple-cupertino',
  displayName: 'Apple Cupertino / Liquid Glass',
  renderHeader: (props) => <AppleCupertinoHeader {...props} />,
  renderSectionCard: (props) => <AppleCupertinoSectionCard {...props} />,
};

const ChromeContext = createContext<ChromeAdapter>(neutralChromeAdapter);

export function ChromeProvider({
  mode,
  children,
}: {
  mode: ChromeAdapterMode;
  children: React.ReactNode;
}) {
  const adapter = useMemo(
    () =>
      mode === 'apple-cupertino'
        ? appleCupertinoChromeAdapter
        : neutralChromeAdapter,
    [mode]
  );

  return (
    <ChromeContext.Provider value={adapter}>{children}</ChromeContext.Provider>
  );
}

export function useChromeAdapter(): ChromeAdapter {
  return useContext(ChromeContext);
}

const styles = StyleSheet.create({
  headerRow: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  headerSideLeft: {
    minWidth: 76,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  headerSideRight: {
    minWidth: 76,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  neutralHeader: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E4E7EC',
    paddingBottom: 8,
  },
  neutralBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: '#F2F4F7',
  },
  neutralBackLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1D2939',
    marginLeft: 2,
  },
  neutralTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#101828',
  },
  neutralSubtitle: {
    fontSize: 11,
    color: '#667085',
    marginTop: 1,
  },
  brandBadge: {
    backgroundColor: '#EEF4FF',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#C7D7FE',
  },
  brandBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#3538CD',
    letterSpacing: 0.6,
  },
  neutralSectionWrap: {
    marginBottom: 16,
  },
  neutralSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#344054',
    marginBottom: 8,
    marginLeft: 4,
  },
  neutralCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E4E7EC',
    overflow: 'hidden',
  },
  appleHeader: {
    backgroundColor: 'rgba(249, 249, 251, 0.94)',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(60, 60, 67, 0.22)',
    paddingBottom: 8,
  },
  appleTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000000',
    letterSpacing: -0.3,
  },
  appleSubtitle: {
    fontSize: 11,
    color: '#8E8E93',
  },
  appleBadge: {
    backgroundColor: 'rgba(0, 122, 255, 0.12)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  appleBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#007AFF',
  },
  appleSectionWrap: {
    marginBottom: 18,
  },
  appleSectionTitle: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6E6E73',
    marginBottom: 6,
    marginLeft: 16,
    letterSpacing: 0.3,
  },
  appleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  sectionFooter: {
    fontSize: 12,
    color: '#667085',
    marginTop: 6,
    marginHorizontal: 12,
    lineHeight: 16,
  },
  pressedFade: {
    opacity: 0.72,
  },
  pressedScale: {
    transform: [{ scale: 0.94 }],
  },
});
