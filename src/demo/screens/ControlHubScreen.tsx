import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  isAppleNativeGlassActive,
  type NavigationAdapter,
  useChromeAdapter,
} from '../../swipe-back-kit';
import { useDemoConfig } from '../DemoConfigContext';

interface SegmentOption<T extends string> {
  label: string;
  value: T;
}

function SegmentedRow<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly SegmentOption<T>[];
  onChange: (next: T) => void;
}) {
  return (
    <View style={styles.rowBlock}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.segmentGroup}>
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => onChange(opt.value)}
              style={[styles.segmentBtn, active && styles.segmentBtnActive]}
            >
              <Text
                style={[styles.segmentText, active && styles.segmentTextActive]}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function ToggleRow({
  label,
  hint,
  value,
  onValueChange,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
}) {
  return (
    <View style={styles.switchRow}>
      <View style={styles.switchTextWrap}>
        <Text style={styles.rowLabel}>{label}</Text>
        {hint ? <Text style={styles.rowHint}>{hint}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#D0D5DD', true: '#0A84FF' }}
      />
    </View>
  );
}

export function ControlHubScreen({
  navigation,
}: {
  navigation: NavigationAdapter;
}) {
  const insets = useSafeAreaInsets();
  const chrome = useChromeAdapter();
  const { settings, updateSettings, resetDefaults } = useDemoConfig();
  const nativeGlassReady = isAppleNativeGlassActive(settings.glassSurfaceMode);

  const scenarios = [
    {
      name: 'glass-showcase',
      title: 'Liquid Glass 视觉与手感',
      badge: '核心验收',
      desc: '高对比渐变画布，测试左右双边缘拉出液态玻璃图标、Y轴随动、形变与过阈值震动。',
    },
    {
      name: 'long-article',
      title: '长列表垂直滚动防冲突',
      badge: '滚动冲突',
      desc: '测试快速上下滑动阅读时不会误触返回，从左右边缘横向内滑即可触发返回。',
    },
    {
      name: 'horizontal-gallery',
      title: '横向轮播与边缘手势共存',
      badge: '横向共存',
      desc: '测试屏幕中间横向翻页相册归属轮播图，仅边缘触发返回手势。',
    },
    {
      name: 'nested-guard',
      title: '多级栈 + 拦截确认卫士',
      badge: '路由拦截',
      desc: '测试连续 Push 多级页面，以及开启“未保存拦截”后侧滑弹出确认框。',
    },
  ];

  return (
    <View style={styles.screen}>
      {chrome.renderHeader({
        title: '小右 · Righty',
        subtitle: `UI 壳层: ${chrome.displayName}`,
        canGoBack: false,
        rightAccessory: (
          <Pressable onPress={resetDefaults} style={styles.resetPill}>
            <Text style={styles.resetPillText}>重置</Text>
          </Pressable>
        ),
      })}

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(88, insets.bottom + 76) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>小右 (Righty) · 双平台侧滑返回验收台</Text>
          <Text style={styles.heroBody}>
            运行环境：
            <Text style={styles.heroStrong}>
              {Platform.OS.toUpperCase()} {String(Platform.Version)}
            </Text>
            {' · '}当前玻璃材质：
            <Text style={styles.heroStrong}>
              {nativeGlassReady
                ? 'Apple 原生 GlassView (Liquid Glass)'
                : '跨端液态玻璃模拟层 (Expo Blur + Specular)'}
            </Text>
            。在 iOS / iDroid 环境下可实时对比原生与模拟质感。
          </Text>
        </View>

        {chrome.renderSectionCard({
          title: '进入多场景验收页（进入后可从左右边缘滑回）',
          children: (
            <View>
              {scenarios.map((item, idx) => (
                <Pressable
                  key={item.name}
                  onPress={() => navigation.push(item.name, item.title)}
                  style={({ pressed }) => [
                    styles.scenarioItem,
                    idx > 0 && styles.itemDivider,
                    pressed && styles.itemPressed,
                  ]}
                >
                  <View style={styles.scenarioHeader}>
                    <Text style={styles.scenarioTitle}>{item.title}</Text>
                    <View style={styles.scenarioBadge}>
                      <Text style={styles.scenarioBadgeText}>{item.badge}</Text>
                    </View>
                  </View>
                  <Text style={styles.scenarioDesc}>{item.desc}</Text>
                </Pressable>
              ))}
            </View>
          ),
        })}

        {chrome.renderSectionCard({
          title: '触发样式与手势规则',
          footer:
            '提示：覆盖式液态玻璃模式支持“预见式返回”；经典平移模式支持右边缘“跟手左移”或“统一右移”。',
          children: (
            <View style={styles.cardPadding}>
              <SegmentedRow
                label="返回触发样式"
                value={settings.mode}
                options={[
                  { label: '液态玻璃图标', value: 'glass-indicator' },
                  { label: 'iOS 经典平移', value: 'classic-slide' },
                ]}
                onChange={(mode) => updateSettings({ mode })}
              />

              {settings.mode === 'glass-indicator' ? (
                <>
                  <View style={styles.innerDivider} />
                  <SegmentedRow
                    label="液态玻璃形态"
                    value={settings.indicatorShape}
                    options={[
                      { label: '圆形液态玻璃 Icon', value: 'glass-circle' },
                      { label: '液态玻璃弧形区', value: 'glass-edge-curve' },
                    ]}
                    onChange={(indicatorShape) =>
                      updateSettings({ indicatorShape })
                    }
                  />
                </>
              ) : null}

              <View style={styles.innerDivider} />

              <SegmentedRow
                label="允许触发边缘"
                value={settings.allowedEdges}
                options={[
                  { label: '左右双边缘', value: 'both' },
                  { label: '仅左边缘', value: 'left' },
                  { label: '仅右边缘', value: 'right' },
                ]}
                onChange={(allowedEdges) => updateSettings({ allowedEdges })}
              />

              {settings.mode === 'classic-slide' ? (
                <>
                  <View style={styles.innerDivider} />
                  <SegmentedRow
                    label="右边缘经典平移方向"
                    value={settings.classicRightEdgeDirection}
                    options={[
                      { label: '跟手向左移', value: 'follow-finger' },
                      { label: '统一向右移', value: 'always-right' },
                    ]}
                    onChange={(classicRightEdgeDirection) =>
                      updateSettings({ classicRightEdgeDirection })
                    }
                  />
                </>
              ) : null}

              <View style={styles.innerDivider} />

              <ToggleRow
                label="预见式返回 (Predictive Back)"
                hint="拖动时当前页缩放圆角、微随手指位移，透出上一页"
                value={settings.predictiveBackEnabled}
                onValueChange={(predictiveBackEnabled) =>
                  updateSettings({ predictiveBackEnabled })
                }
              />

              <View style={styles.innerDivider} />

              <ToggleRow
                label="过阈值震动反馈 (Haptics)"
                hint="跨过触发阈值时单次清脆震动；iOS 自动映射到 UIImpactFeedback"
                value={settings.hapticsEnabled}
                onValueChange={(hapticsEnabled) =>
                  updateSettings({ hapticsEnabled })
                }
              />
            </View>
          ),
        })}

        {chrome.renderSectionCard({
          title: '安卓真机防系统手势冲突 + iOS 适配预览',
          footer:
            '安卓全面屏手机系统会拦截贴边 0~24dp 滑动。调试时默认开启 24dp 内缩安全热区，也可切换 0dp 真边缘验收（或配合安卓三大金刚键）。',
          children: (
            <View style={styles.cardPadding}>
              <SegmentedRow
                label="热区距屏幕边缘内缩 (Android 避让)"
                value={String(settings.androidEdgeInsetOffset)}
                options={[
                  { label: '24dp 防系统拦截', value: '24' },
                  { label: '0dp 真边缘 (iOS态)', value: '0' },
                ]}
                onChange={(v) =>
                  updateSettings({ androidEdgeInsetOffset: Number(v) })
                }
              />

              <View style={styles.innerDivider} />

              <SegmentedRow
                label="UI 控件壳层适配器 (Adapter)"
                value={settings.chromeMode}
                options={[
                  { label: '跨端中性控件', value: 'neutral' },
                  { label: 'Apple Cupertino 风格', value: 'apple-cupertino' },
                ]}
                onChange={(chromeMode) => updateSettings({ chromeMode })}
              />

              <View style={styles.innerDivider} />

              <SegmentedRow
                label="玻璃材质渲染策略"
                value={settings.glassSurfaceMode}
                options={[
                  { label: '自动 (iOS用原生)', value: 'auto' },
                  { label: '强制跨端模拟', value: 'cross-platform' },
                ]}
                onChange={(glassSurfaceMode) =>
                  updateSettings({ glassSurfaceMode })
                }
              />

              <View style={styles.innerDivider} />

              <ToggleRow
                label="显示边缘热区高亮带 (进入子页可见)"
                hint="子页面左右两侧显示虚线蓝带，直观确认可滑区域"
                value={settings.showDebugEdgeZones}
                onValueChange={(showDebugEdgeZones) =>
                  updateSettings({ showDebugEdgeZones })
                }
              />

              <View style={styles.innerDivider} />

              <ToggleRow
                label="显示底部手势遥测浮窗"
                value={settings.showTelemetry}
                onValueChange={(showTelemetry) =>
                  updateSettings({ showTelemetry })
                }
              />
            </View>
          ),
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F2F4F7',
  },
  content: {
    padding: 16,
  },
  resetPill: {
    backgroundColor: '#EEF4FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  resetPillText: {
    color: '#0A84FF',
    fontSize: 12,
    fontWeight: '700',
  },
  heroCard: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  heroBody: {
    color: '#CBD5E1',
    fontSize: 13,
    lineHeight: 19,
  },
  heroStrong: {
    color: '#60A5FA',
    fontWeight: '700',
  },
  scenarioItem: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  itemDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E4E7EC',
  },
  itemPressed: {
    backgroundColor: '#F8FAFC',
  },
  scenarioHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  scenarioTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#101828',
    flex: 1,
    marginRight: 8,
  },
  scenarioBadge: {
    backgroundColor: '#EFF8FF',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#B2DDFF',
  },
  scenarioBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#175CD3',
  },
  scenarioDesc: {
    fontSize: 12,
    color: '#667085',
    lineHeight: 17,
  },
  cardPadding: {
    padding: 14,
  },
  rowBlock: {
    gap: 8,
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1D2939',
  },
  rowHint: {
    fontSize: 12,
    color: '#667085',
    marginTop: 2,
    lineHeight: 16,
  },
  segmentGroup: {
    flexDirection: 'row',
    backgroundColor: '#F2F4F7',
    borderRadius: 12,
    padding: 3,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#667085',
  },
  segmentTextActive: {
    color: '#0A84FF',
    fontWeight: '700',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  switchTextWrap: {
    flex: 1,
  },
  innerDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E4E7EC',
    marginVertical: 12,
  },
});
