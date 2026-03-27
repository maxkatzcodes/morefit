import React, { useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Animated,
  StyleSheet,
  NativeSyntheticEvent,
  NativeScrollEvent,
  ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors } from '@/constants/colors';
import { typography } from '@/constants/typography';

const ITEM_HEIGHT = 48;
const VISIBLE_ITEMS = 5;
const PICKER_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;

interface ScrollPickerProps {
  items: { label: string; value: number | string }[];
  selectedValue: number | string | null;
  onValueChange: (value: number | string) => void;
  style?: ViewStyle;
  width?: number;
}

function PickerItem({
  label,
  index,
  scrollOffset,
}: {
  label: string;
  index: number;
  scrollOffset: Animated.Value;
}) {
  const opacity = scrollOffset.interpolate({
    inputRange: [
      (index - 2) * ITEM_HEIGHT,
      (index - 1) * ITEM_HEIGHT,
      index * ITEM_HEIGHT,
      (index + 1) * ITEM_HEIGHT,
      (index + 2) * ITEM_HEIGHT,
    ],
    outputRange: [0.15, 0.4, 1, 0.4, 0.15],
    extrapolate: 'clamp',
  });

  const scale = scrollOffset.interpolate({
    inputRange: [
      (index - 2) * ITEM_HEIGHT,
      (index - 1) * ITEM_HEIGHT,
      index * ITEM_HEIGHT,
      (index + 1) * ITEM_HEIGHT,
      (index + 2) * ITEM_HEIGHT,
    ],
    outputRange: [0.85, 0.9, 1, 0.9, 0.85],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View style={[styles.item, { opacity, transform: [{ scale }] }]}>
      <Animated.Text style={[typography.title, styles.itemText]}>
        {label}
      </Animated.Text>
    </Animated.View>
  );
}

export function ScrollPicker({
  items,
  selectedValue,
  onValueChange,
  style,
  width,
}: ScrollPickerProps) {
  const scrollOffset = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<any>(null);
  const lastIndex = useRef(-1);

  // Scroll to initial value
  useEffect(() => {
    if (selectedValue != null) {
      const idx = items.findIndex((item) => item.value === selectedValue);
      if (idx >= 0) {
        lastIndex.current = idx;
        setTimeout(() => {
          flatListRef.current?.scrollToOffset({
            offset: idx * ITEM_HEIGHT,
            animated: false,
          });
        }, 100);
      }
    }
  }, []);

  const handleMomentumEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = e.nativeEvent.contentOffset.y;
      const index = Math.round(y / ITEM_HEIGHT);
      const clamped = Math.max(0, Math.min(index, items.length - 1));
      if (clamped !== lastIndex.current) {
        lastIndex.current = clamped;
        Haptics.selectionAsync();
        onValueChange(items[clamped].value);
      }
    },
    [items, onValueChange],
  );

  // Padding so first/last items can center
  const padCount = Math.floor(VISIBLE_ITEMS / 2);
  const paddedData = [
    ...Array(padCount).fill({ label: '', value: '__pad_top' }),
    ...items,
    ...Array(padCount).fill({ label: '', value: '__pad_bottom' }),
  ];

  return (
    <View style={[styles.container, { height: PICKER_HEIGHT }, width ? { width } : undefined, style]}>
      {/* Selection highlight */}
      <View style={styles.highlight} pointerEvents="none" />

      <Animated.FlatList
        ref={flatListRef}
        data={paddedData}
        renderItem={({ item, index }: { item: any; index: number }) => {
          if (String(item.value).startsWith('__pad')) {
            return <View style={styles.item} />;
          }
          return (
            <PickerItem
              label={item.label}
              index={index - padCount}
              scrollOffset={scrollOffset}
            />
          );
        }}
        keyExtractor={(item: any, index: number) => `${item.value}_${index}`}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollOffset } } }],
          { useNativeDriver: false },
        )}
        scrollEventThrottle={16}
        onMomentumScrollEnd={handleMomentumEnd}
        getItemLayout={(_: any, index: number) => ({
          length: ITEM_HEIGHT,
          offset: ITEM_HEIGHT * index,
          index,
        })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    position: 'relative',
  },
  highlight: {
    position: 'absolute',
    top: ITEM_HEIGHT * Math.floor(VISIBLE_ITEMS / 2),
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    backgroundColor: colors.warmWhite,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.sand,
    zIndex: -1,
  },
  item: {
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemText: {
    textAlign: 'center',
  },
});
