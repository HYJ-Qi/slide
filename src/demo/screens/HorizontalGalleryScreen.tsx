import React, { useEffect } from 'react';
import {
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  type NavigationAdapter,
  useChromeAdapter,
  useSwipeBackConflict,
} from '../../swipe-back-kit';

const GALLERY_CARDS: {
  id: string;
  title: string;
  tag: string;
  colors: readonly [string, string];
}[] = [
  {
    id: '1',
    title: '极光冰川 · 边缘隔离',
    tag: 'Card 01 / 05',
    colors: ['#0EA5E9', '#1D4ED8'],
  },
  {
    id: '2',
    title: '暮色霓虹 · 滑动冲突测试',
    tag: 'Card 02 / 05',
    colors: ['#EC4899', '#7C3AED'],
  },
  {
    id: '3',
    title: '翡翠森林 · 水平手势归属',
    tag: 'Card 03 / 05',
    colors: ['#10B981', '#047857'],
  },
  {
    id: '4',
    title: '琥珀沙丘 · 双边缘验证',
    tag: 'Card 04 / 05',
    colors: ['#F59E0B', '#D97706'],
  },
  {
    id: '5',
    title: '深海夜空 · iOS 平滑迁移',
    tag: 'Card 05 / 05',
    colors: ['#334155', '#0F172A'],
  },
];

const TAGS = [
  '全部摄影',
  '液态玻璃',
  '人像特写',
  '建筑光影',
  '夜景长曝',
  '胶片质感',
  '航拍视角',
];

export function HorizontalGalleryScreen({
  navigation,
}: {
  navigation: NavigationAdapter;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const chrome = useChromeAdapter();
  const { registerZone, edgeGestures } = useSwipeBackConflict();

  useEffect(() => {
    return registerZone({
      id: 'horizontal-gallery-carousel',
      label: 'Horizontal Card Carousel',
      preferEdgeOnly: true,
    });
  }, [registerZone]);

  const cardWidth = Math.max(240, width - 96);

  return (
    <View style={styles.screen}>
      {chrome.renderHeader({
        title: '横向轮播与边缘共存',
        subtitle: '中间滑动归轮播 · 边缘滑动返回',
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
        <View style={styles.tipBox}>
          <Text style={styles.tipTitle}>冲突测试重点</Text>
          <Text style={styles.tipBody}>
            • 在下方画廊卡片区域左右滑动：应流畅切换卡片 01~05，不会触发返回。{'\n'}
            • 从屏幕左侧或右侧蓝色虚线热区向内滑：立即呼出返回手势。
          </Text>
        </View>

        <Text style={styles.sectionLabel}>横向标签栏 (Horizontal ScrollView)</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          requireToFail={edgeGestures}
          contentContainerStyle={styles.tagsRow}
        >
          {TAGS.map((tag, i) => (
            <View
              key={tag}
              style={[styles.tagChip, i === 0 && styles.tagChipActive]}
            >
              <Text
                style={[styles.tagText, i === 0 && styles.tagTextActive]}
              >
                {tag}
              </Text>
            </View>
          ))}
        </ScrollView>

        <Text style={styles.sectionLabel}>横向分页画廊 (Carousel)</Text>
        <ScrollView
          horizontal
          pagingEnabled={false}
          decelerationRate="fast"
          snapToInterval={cardWidth + 14}
          showsHorizontalScrollIndicator={false}
          requireToFail={edgeGestures}
          contentContainerStyle={styles.carouselRow}
        >
          {GALLERY_CARDS.map((card) => (
            <LinearGradient
              key={card.id}
              colors={card.colors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.galleryCard, { width: cardWidth }]}
            >
              <View style={styles.cardBadge}>
                <Text style={styles.cardBadgeText}>{card.tag}</Text>
              </View>
              <Text style={styles.cardTitle}>{card.title}</Text>
              <Text style={styles.cardSub}>
                在卡片中央左右拖拽测试横向滚动归属权
              </Text>
            </LinearGradient>
          ))}
        </ScrollView>

        <View style={styles.explainCard}>
          <Text style={styles.explainTitle}>为什么两者互不冲突？</Text>
          <Text style={styles.explainBody}>
            容器级手势在原生手势层通过 hitSlop 精确限定在左右 {`edgeHitWidth=28dp`} 边缘热区内，并配合 failOffsetY([-8, 8]) 与 RNGH ScrollView 原生协同：屏幕中央的横向卡片轮播与标签栏 100% 不受父容器拦截。
          </Text>
        </View>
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
    paddingVertical: 16,
  },
  tipBox: {
    marginHorizontal: 16,
    backgroundColor: '#ECFDF3',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#ABEFC6',
    marginBottom: 18,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#067647',
    marginBottom: 4,
  },
  tipBody: {
    fontSize: 13,
    color: '#067647',
    lineHeight: 19,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#344054',
    marginHorizontal: 16,
    marginBottom: 10,
  },
  tagsRow: {
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 20,
  },
  tagChip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E4E7EC',
  },
  tagChipActive: {
    backgroundColor: '#0A84FF',
    borderColor: '#0A84FF',
  },
  tagText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#344054',
  },
  tagTextActive: {
    color: '#FFFFFF',
  },
  carouselRow: {
    paddingHorizontal: 48,
    gap: 14,
    marginBottom: 20,
  },
  galleryCard: {
    height: 220,
    borderRadius: 24,
    padding: 20,
    justifyContent: 'flex-end',
  },
  cardBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 10,
  },
  cardBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
  },
  cardSub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
  },
  explainCard: {
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E4E7EC',
  },
  explainTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#101828',
    marginBottom: 6,
  },
  explainBody: {
    fontSize: 13,
    color: '#475467',
    lineHeight: 20,
  },
});
