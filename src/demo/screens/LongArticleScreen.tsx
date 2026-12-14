import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type NavigationAdapter, useChromeAdapter } from '../../swipe-back-kit';

const ARTICLE_PARAGRAPHS = Array.from({ length: 14 }, (_, idx) => ({
  id: idx + 1,
  title: `段落 ${idx + 1} · 垂直滚动与边缘返回隔离验证`,
    body:
      '在日常信息流、评论区和设置长列表页面中，用户的绝大多数滑动都带有一定的斜角。如果返回手势判定不够克制，就很容易在快速下滑时误触退出。本框架通过原生级 hitSlop 边缘热区 + failOffsetY([-8, 8]) 仲裁：一旦垂直位移先达到 8dp 立即交还给 RNGH ScrollView；仅当手指从左右热区水平向内拉动超过 12dp 时接管返回手势。',
}));

export function LongArticleScreen({
  navigation,
}: {
  navigation: NavigationAdapter;
}) {
  const insets = useSafeAreaInsets();
  const chrome = useChromeAdapter();

  return (
    <View style={styles.screen}>
      {chrome.renderHeader({
        title: '长列表垂直滚动测试',
        subtitle: '上下急滑不误触 · 左右边缘可滑回',
        canGoBack: navigation.canGoBack(),
        onPressBack: () => {
          void navigation.pop('button');
        },
      })}

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(88, insets.bottom + 76) },
        ]}
      >
        <View style={styles.tipBanner}>
          <Text style={styles.tipTitle}>验收指引</Text>
          <Text style={styles.tipText}>
            1. 在列表中间快速上下滑动，确认滚动流畅且不会意外激活返回图标。{'\n'}
            2. 在左侧或右侧蓝色虚线热区内，水平向屏幕中央滑动触发返回。
          </Text>
        </View>

        {ARTICLE_PARAGRAPHS.map((item) => (
          <View key={item.id} style={styles.articleCard}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardBody}>{item.body}</Text>
          </View>
        ))}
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
    gap: 12,
  },
  tipBanner: {
    backgroundColor: '#EFF8FF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#B2DDFF',
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#175CD3',
    marginBottom: 4,
  },
  tipText: {
    fontSize: 13,
    color: '#1849A9',
    lineHeight: 19,
  },
  articleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E4E7EC',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#101828',
    marginBottom: 6,
  },
  cardBody: {
    fontSize: 13,
    color: '#475467',
    lineHeight: 20,
  },
});
