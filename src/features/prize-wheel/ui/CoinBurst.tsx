import React, { useEffect, useMemo, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';
import { PLANE_PATH } from '@/shared/ui/three-d';

const N = 22;

/**
 * Gold coins bursting out from behind the result card on a win — a short
 * celebration (1.5s), not a loop. Positions are sampled along a ballistic
 * curve so it runs on the native driver. Skipped with reduced motion.
 */
export function CoinBurst({ play }: { play: boolean }) {
  const t = useRef(new Animated.Value(0)).current;
  const reduce = useRef(false);

  const coins = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => {
        const a =
          -Math.PI / 2 + (i / (N - 1) - 0.5) * Math.PI * 1.25 + (Math.random() - 0.5) * 0.25;
        const v = 300 + Math.random() * 180;
        return {
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          spin: (Math.random() - 0.5) * 720,
          size: 22 + Math.random() * 14,
        };
      }),
    []
  );

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then((r) => (reduce.current = r))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!play || reduce.current) return;
    t.setValue(0);
    Animated.timing(t, {
      toValue: 1,
      duration: 1200,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start();
  }, [play, t]);

  if (!play) return null;
  const steps = [0, 0.15, 0.3, 0.45, 0.6, 0.8, 1];
  const G = 900; // px/s² — gravity, in "seconds" of the 1.2s run

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {coins.map((c, i) => {
        const x = t.interpolate({
          inputRange: steps,
          outputRange: steps.map((p) => c.vx * p * 1.2),
        });
        const y = t.interpolate({
          inputRange: steps,
          outputRange: steps.map((p) => c.vy * p * 1.2 + 0.5 * G * (p * 1.2) ** 2),
        });
        const rot = t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${c.spin}deg`] });
        const op = t.interpolate({ inputRange: [0, 0.05, 0.75, 1], outputRange: [0, 1, 1, 0] });
        return (
          <Animated.View
            key={i}
            style={[
              styles.coin,
              {
                marginLeft: -c.size / 2,
                marginTop: -c.size / 2,
                opacity: op,
                transform: [{ translateX: x }, { translateY: y }, { rotate: rot }],
              },
            ]}>
            <Svg width={c.size} height={c.size} viewBox="0 0 32 32">
              <Defs>
                <RadialGradient id="cb" cx="0.35" cy="0.3" r="0.8">
                  <Stop offset="0" stopColor="#FFF6B8" />
                  <Stop offset="0.6" stopColor="#F5BE2A" />
                  <Stop offset="1" stopColor="#C7860A" />
                </RadialGradient>
              </Defs>
              <Circle cx={16} cy={16} r={15} fill="url(#cb)" stroke="#FFF3C4" strokeWidth={1.5} />
              <Path d={PLANE_PATH} fill="#B87400" transform="translate(7 7) scale(0.75)" />
            </Svg>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  coin: { position: 'absolute', left: '50%', top: '38%' },
});
