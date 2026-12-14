import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  type NavigationAdapter,
  type RouteScreenEntry,
  useChromeAdapter,
} from '../../swipe-back-kit';

export function NestedGuardScreen({
  route,
  navigation,
}: {
  route: RouteScreenEntry;
  navigation: NavigationAdapter;
}) {
  const insets = useSafeAreaInsets();
  const chrome = useChromeAdapter();
  const [guardEnabled, setGuardEnabled] = useState(true);
  const stackDepth = navigation.getStack().length;
  const depthParam =
    typeof route.params?.depth === 'number' ? route.params.depth : stackDepth;

  useEffect(() => {
    if (!guardEnabled) {
      navigation.setBeforePopGuard(route.key, null);
      return;
    }

    navigation.setBeforePopGuard(route.key, () => {
      return new Promise<boolean>((resolve) => {
        Alert.alert(
          '确认离开当前页？',
          '当前页面开启了“未保存修改拦截 (beforePop Guard)”。选择“留在本页”可验证页面平滑回弹复位。',
          [
            {
              text: '留在本页',
              style: 'cancel',
              onPress: () => resolve(false),
            },
            {
              text: '放弃并返回',
              style: 'destructive',
              onPress: () => resolve(true),
            },
          ],
          {
            cancelable: true,
            onDismiss: () => resolve(false),
          }
        );
      });
    });

    return () => {
      navigation.setBeforePopGuard(route.key, null);
    };
  }, [guardEnabled, navigation, route.key]);

  return (
    <View style={styles.screen}>
      {chrome.renderHeader({
        title: `多级栈验证 · 第 ${depthParam} 层`,
        subtitle: guardEnabled ? '拦截卫士已开启' : '自由返回模式',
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
        <View style={styles.depthCard}>
          <Text style={styles.depthLabel}>当前导航栈深度</Text>
          <Text style={styles.depthValue}>Level {stackDepth}</Text>
          <Text style={styles.depthHint}>
            支持从任意层级连续使用左/右边缘滑回上一级，或点击下方按钮继续入栈。
          </Text>
        </View>

        <View style={styles.guardCard}>
          <View style={styles.guardRow}>
            <View style={styles.guardText}>
              <Text style={styles.guardTitle}>
                未保存修改拦截 (beforePop Guard)
              </Text>
              <Text style={styles.guardSub}>
                开启后，无论左侧滑、右侧滑还是安卓系统返回键，都会先弹窗确认；取消则页面回弹不退出。
              </Text>
            </View>
            <Switch
              value={guardEnabled}
              onValueChange={setGuardEnabled}
              trackColor={{ false: '#D0D5DD', true: '#0A84FF' }}
            />
          </View>
        </View>

        <Pressable
          onPress={() =>
            navigation.push('nested-guard', `第 ${stackDepth + 1} 层页面`, {
              depth: stackDepth + 1,
            })
          }
          style={({ pressed }) => [
            styles.pushButton,
            pressed && styles.pushButtonPressed,
          ]}
        >
          <Text style={styles.pushButtonText}>
            继续 Push 下一级页面 (Level {stackDepth + 1})
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  content: {
    padding: 16,
    gap: 14,
  },
  depthCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 18,
  },
  depthLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
  },
  depthValue: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    marginVertical: 4,
  },
  depthHint: {
    color: '#CBD5E1',
    fontSize: 13,
    lineHeight: 19,
  },
  guardCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E4E7EC',
  },
  guardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  guardText: {
    flex: 1,
  },
  guardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#101828',
    marginBottom: 4,
  },
  guardSub: {
    fontSize: 12,
    color: '#667085',
    lineHeight: 18,
  },
  pushButton: {
    backgroundColor: '#0A84FF',
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
  },
  pushButtonPressed: {
    opacity: 0.85,
  },
  pushButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
