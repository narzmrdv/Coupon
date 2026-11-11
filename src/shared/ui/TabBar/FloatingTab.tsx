import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, type GestureResponderEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { hp, wp } from '@/shared/lib/responsive';

/**
 * Floating "island" tab bar (Alex, 11.11): it hovers above the bottom edge
 * with rounded corners and a soft shadow instead of being glued to it.
 * Screens inside the tabs keep their last content clear of it with
 * useTabBarSpace().
 */
export const FLOAT_BAR_H = hp(66);
export const FLOAT_BAR_GAP = hp(10);
export const FLOAT_BAR_SIDE = wp(14);

/** Space the floating bar takes at the bottom of a tab screen. */
export function useTabBarSpace() {
  const insets = useSafeAreaInsets();
  return FLOAT_BAR_H + FLOAT_BAR_GAP + Math.max(insets.bottom, hp(4));
}

export function useFloatingBarStyle() {
  const insets = useSafeAreaInsets();
  return {
    position: 'absolute' as const,
    left: FLOAT_BAR_SIDE,
    right: FLOAT_BAR_SIDE,
    bottom: FLOAT_BAR_GAP + Math.max(insets.bottom, hp(4)),
    height: FLOAT_BAR_H,
    paddingTop: hp(6),
    paddingBottom: hp(6),
    borderRadius: wp(28),
    backgroundColor: '#FFFFFF',
    borderTopWidth: 0,
    shadowColor: '#0B3E8C',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 14,
    overflow: 'visible' as const,
  };
}

type TabButtonProps = {
  children?: React.ReactNode;
  onPress?: (e: GestureResponderEvent) => void;
  onLongPress?: (e: GestureResponderEvent) => void;
  accessibilityState?: { selected?: boolean };
  accessibilityLabel?: string;
  testID?: string;
  style?: any;
};

/**
 * A tab that answers the finger: it sinks on touch, springs back with a small
 * overshoot, and the chosen tab lifts its icon and grows a soft blue pill.
 */
export function FloatingTabButton({
  children,
  onPress,
  onLongPress,
  accessibilityState,
  accessibilityLabel,
  testID,
  style,
}: TabButtonProps) {
  const selected = !!accessibilityState?.selected;
  const press = useRef(new Animated.Value(1)).current;
  const on = useRef(new Animated.Value(selected ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(on, {
      toValue: selected ? 1 : 0,
      damping: 14,
      stiffness: 220,
      mass: 0.8,
      useNativeDriver: true,
    }).start();
  }, [selected, on]);

  const pressIn = () =>
    Animated.timing(press, {
      toValue: 0.88,
      duration: 90,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  const pressOut = () =>
    Animated.spring(press, {
      toValue: 1,
      damping: 8,
      stiffness: 300,
      mass: 0.6,
      useNativeDriver: true,
    }).start();

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={pressIn}
      onPressOut={pressOut}
      accessibilityRole="tab"
      accessibilityState={accessibilityState}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[style, styles.btn]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.pill,
          {
            opacity: on,
            transform: [{ scaleX: on.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.inner,
          {
            transform: [
              { scale: press },
              { translateY: on.interpolate({ inputRange: [0, 1], outputRange: [0, -hp(1.5)] }) },
            ],
          },
        ]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  inner: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  pill: {
    position: 'absolute',
    top: hp(2),
    bottom: hp(2),
    left: wp(6),
    right: wp(6),
    borderRadius: wp(20),
    backgroundColor: 'rgba(14, 165, 233, 0.12)',
  },
});
