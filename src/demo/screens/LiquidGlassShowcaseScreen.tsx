import React, { type ComponentRef, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurTargetView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import {
  LiquidGlassSurface,
  type NavigationAdapter,
  useChromeAdapter,
} from '../../swipe-back-kit';
import { useDemoConfig } from '../DemoConfigContext';

export function LiquidGlassShowcaseScreen({
  navigation,
}: {
  navigation: NavigationAdapter;
}) {
  const insets = useSafeAreaInsets();
  const chrome = useChromeAdapter();
  const { settings, updateSettings } = useDemoConfig();
  const bannerBlurRef = useRef<ComponentRef<typeof View> | null>(null);

  return (
    <View style={styles.screen}>
      {chrome.renderHeader({
        title: 'Liquid Glass 与预见返回',
        subtitle: '高对比背景测试毛玻璃折射与随动',
        canGoBack: navigation.canGoBack(),
        onPressBack: () => {
          void navigation.pop('button');
        },
      })}

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(92, insets.bottom + 80) },
        ]}
      >
        <View style={styles.bannerWrap}>
          {/* BlurTargetView holds the vibrant gradient + high-contrast stripes behind the glass */}
          <BlurTargetView ref={bannerBlurRef} style={styles.bannerTarget}>
            <LinearGradient
              colors={['#0A84FF', '#6366F1', '#EC4899']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.showcaseBanner}
            >
              <Text style={styles.bannerTitle}>高对比度折射验收画布</Text>
              <Text style={styles.bannerDesc}>
                从屏幕左/右蓝色热区向内滑动：观察液态玻璃如何对底层内容产生真实模糊折射、随手指 Y 轴上下追踪，并在越过阈值时震动高亮；同时观察页面缩放透出上一页。
              </Text>

              {/* High-contrast backdrop strip for clear visual verification of Android blur */}
              <View style={styles.backdropStage}>
                <View style={styles.stripeBarA} />
                <View style={styles.stripeBarB} />
                <Text style={styles.backdropWatermark}>
                  REFRACTION · LIQUID GLASS · ANDROID BLUR
                </Text>
              </View>
            </LinearGradient>
          </BlurTargetView>

          {/* Sibling floating glass specimens blurring the BlurTargetView underneath */}
          <View style={styles.specimenOverlay} pointerEvents="none">
            <View style={styles.specimenItem}>
              <LiquidGlassSurface
                width={54}
                height={54}
                borderRadius={27}
                isArmed={false}
                surfaceMode={settings.glassSurfaceMode}
                blurTarget={bannerBlurRef}
              >
                <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M14.5 6L8.5 12L14.5 18"
                    stroke="#FFFFFF"
                    strokeWidth={2.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </LiquidGlassSurface>
              <Text style={styles.specimenLabel}>拉出中 (未过阈值)</Text>
            </View>

            <View style={styles.specimenItem}>
              <LiquidGlassSurface
                width={54}
                height={54}
                borderRadius={27}
                isArmed
                surfaceMode={settings.glassSurfaceMode}
                blurTarget={bannerBlurRef}
              >
                <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M14.5 6L8.5 12L14.5 18"
                    stroke="#FFFFFF"
                    strokeWidth={2.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </LiquidGlassSurface>
              <Text style={styles.specimenLabel}>已激活 (过阈值底光+震动)</Text>
            </View>
          </View>
        </View>

        {/* Quick live comparison switcher */}
        <View style={styles.quickSwitchCard}>
          <Text style={styles.quickTitle}>实时对比切换</Text>
          <View style={styles.quickRow}>
            <Pressable
              onPress={() => updateSettings({ mode: 'glass-indicator' })}
              style={[
                styles.quickBtn,
                settings.mode === 'glass-indicator' && styles.quickBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.quickBtnText,
                  settings.mode === 'glass-indicator' &&
                    styles.quickBtnTextActive,
                ]}
              >
                液态玻璃图标
              </Text>
            </Pressable>

            <Pressable
              onPress={() => updateSettings({ mode: 'classic-slide' })}
              style={[
                styles.quickBtn,
                settings.mode === 'classic-slide' && styles.quickBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.quickBtnText,
                  settings.mode === 'classic-slide' &&
                    styles.quickBtnTextActive,
                ]}
              >
                iOS 经典平移
              </Text>
            </Pressable>
          </View>

          {settings.mode === 'glass-indicator' ? (
            <View style={styles.quickRow}>
              <Pressable
                onPress={() => updateSettings({ indicatorShape: 'glass-circle' })}
                style={[
                  styles.quickBtn,
                  settings.indicatorShape === 'glass-circle' &&
                    styles.quickBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.quickBtnText,
                    settings.indicatorShape === 'glass-circle' &&
                      styles.quickBtnTextActive,
                  ]}
                >
                  圆形玻璃 Icon
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  updateSettings({ indicatorShape: 'glass-edge-curve' })
                }
                style={[
                  styles.quickBtn,
                  settings.indicatorShape === 'glass-edge-curve' &&
                    styles.quickBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.quickBtnText,
                    settings.indicatorShape === 'glass-edge-curve' &&
                      styles.quickBtnTextActive,
                  ]}
                >
                  液态玻璃弧形区
                </Text>
              </Pressable>
            </View>
          ) : null}

          <Pressable
            onPress={() =>
              updateSettings({
                predictiveBackEnabled: !settings.predictiveBackEnabled,
              })
            }
            style={styles.predictiveToggle}
          >
            <Text style={styles.predictiveToggleText}>
              预见式返回动效：
              {settings.predictiveBackEnabled ? '已开启 (缩放圆角预览)' : '已关闭 (仅悬浮图标)'}
            </Text>
          </Pressable>
        </View>

        {/* Dark vs Light glass inspection blocks */}
        <View style={styles.darkBlock}>
          <Text style={styles.darkTitle}>深色区域擦边测试</Text>
          <Text style={styles.darkSub}>
            沿着这片深色区域左右边缘拉动，检查高光描边与半透明折射层次。
          </Text>
        </View>

        <View style={styles.lightBlock}>
          <Text style={styles.lightTitle}>浅色区域擦边测试</Text>
          <Text style={styles.lightSub}>
            沿着浅色区域左右边缘上下拖动拇指，检查 Y 轴阻尼随动与 88dp 阈值触发手感。
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#EEF2F6',
  },
  content: {
    padding: 16,
    gap: 14,
  },
  bannerWrap: {
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  bannerTarget: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  showcaseBanner: {
    padding: 18,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
  },
  bannerDesc: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 16,
  },
  backdropStage: {
    height: 102,
    borderRadius: 18,
    backgroundColor: 'rgba(15, 23, 42, 0.28)',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stripeBarA: {
    position: 'absolute',
    width: '130%',
    height: 22,
    backgroundColor: '#FDE047',
    transform: [{ rotate: '-10deg' }, { translateY: -18 }],
    opacity: 0.78,
  },
  stripeBarB: {
    position: 'absolute',
    width: '130%',
    height: 22,
    backgroundColor: '#34D399',
    transform: [{ rotate: '-10deg' }, { translateY: 20 }],
    opacity: 0.78,
  },
  backdropWatermark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.4,
    opacity: 0.85,
  },
  specimenOverlay: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 24,
    height: 92,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  specimenItem: {
    alignItems: 'center',
    gap: 8,
  },
  specimenLabel: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  quickSwitchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E4E7EC',
    gap: 10,
  },
  quickTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#101828',
  },
  quickRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F2F4F7',
    alignItems: 'center',
  },
  quickBtnActive: {
    backgroundColor: '#0A84FF',
  },
  quickBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#344054',
  },
  quickBtnTextActive: {
    color: '#FFFFFF',
  },
  predictiveToggle: {
    backgroundColor: '#EFF8FF',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#B2DDFF',
  },
  predictiveToggleText: {
    color: '#175CD3',
    fontSize: 12,
    fontWeight: '700',
  },
  darkBlock: {
    backgroundColor: '#111827',
    borderRadius: 20,
    padding: 20,
  },
  darkTitle: {
    color: '#F9FAFB',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  darkSub: {
    color: '#9CA3AF',
    fontSize: 13,
    lineHeight: 19,
  },
  lightBlock: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E4E7EC',
  },
  lightTitle: {
    color: '#101828',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  lightSub: {
    color: '#475467',
    fontSize: 13,
    lineHeight: 19,
  },
});
