import React, { useCallback, useEffect, useRef } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

/**
 * Shared press feel: the control sinks on touch (scale 0.94, 90ms), springs
 * back with a small overshoot on release, and a thin light ring pulses out
 * from its edge. Everything runs on the native driver.
 */
export function usePressPulse({
  ringRadius = 999,
  ringGrow = 1.35,
}: { ringRadius?: number; ringGrow?: number } = {}) {
  const scale = useRef(new Animated.Value(1)).current;
  const ring = useRef(new Animated.Value(0)).current;

  const onPressIn = useCallback(() => {
    Animated.timing(scale, {
      toValue: 0.94,
      duration: 90,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [scale]);

  const onPressOut = useCallback(() => {
    Animated.spring(scale, {
      toValue: 1,
      damping: 9,
      stiffness: 320,
      mass: 0.7,
      useNativeDriver: true,
    }).start();
    ring.setValue(0);
    Animated.timing(ring, {
      toValue: 1,
      duration: 520,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [scale, ring]);

  const ringStyle = {
    ...StyleSheet.absoluteFillObject,
    borderRadius: ringRadius,
    borderWidth: 2,
    borderColor: 'rgba(255, 236, 160, 0.9)',
    opacity: ring.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 0.9, 0] }),
    transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [1, ringGrow] }) }],
  };

  return { scale, onPressIn, onPressOut, ringStyle };
}

/** Gentle "breathing" every few seconds — invites a tap without nagging. */
export function useBreathe(enabled = true, everyMs = 3200) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!enabled) return;
    let loop: Animated.CompositeAnimation | null = null;
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (!alive || reduce) return;
        loop = Animated.loop(
          Animated.sequence([
            Animated.timing(v, {
              toValue: 1,
              duration: 420,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }),
            Animated.timing(v, {
              toValue: 0,
              duration: 520,
              easing: Easing.inOut(Easing.quad),
              useNativeDriver: true,
            }),
            Animated.delay(everyMs - 940),
          ])
        );
        loop.start();
      });
    return () => {
      alive = false;
      loop?.stop();
    };
  }, [enabled, everyMs, v]);
  return v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] });
}

type Props = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  /** Radius of the pulse ring — match the control's corner radius. */
  ringRadius?: number;
  /** How far the ring grows (scale); wide banners want a small value. */
  ringGrow?: number;
  /** Style for the outer Pressable — e.g. flex: 1 so the control fills a row cell. */
  containerStyle?: StyleProp<ViewStyle>;
  /** Extra breathing scale (from useBreathe) multiplied with the press scale. */
  breathe?: Animated.AnimatedInterpolation<number>;
  children: React.ReactNode;
};

/** Pressable with the shared sink + spring + ring pulse. */
export function PulsePressable({
  style,
  containerStyle,
  ringRadius,
  ringGrow,
  breathe,
  children,
  onPressIn,
  onPressOut,
  ...rest
}: Props) {
  const p = usePressPulse({ ringRadius, ringGrow });
  const transform = breathe ? [{ scale: p.scale }, { scale: breathe }] : [{ scale: p.scale }];
  return (
    <Pressable
      {...rest}
      style={containerStyle}
      onPressIn={(e) => {
        p.onPressIn();
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        p.onPressOut();
        onPressOut?.(e);
      }}>
      <Animated.View style={[style, { transform }]}>
        {children}
        <Animated.View pointerEvents="none" style={p.ringStyle} />
      </Animated.View>
    </Pressable>
  );
}
