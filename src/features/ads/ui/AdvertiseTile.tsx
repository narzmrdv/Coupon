import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { Megaphone3D } from '@/shared/ui/three-d';
import { wp, fontSize } from '@/shared/lib/responsive';

type Props = {
  /** "Ваша реклама". */
  line1: string;
  /** "в приложении!" — on a pink marker. */
  line2: string;
  onPress: () => void;
  accessibilityLabel?: string;
};

const WIGGLE_EVERY_MS = 3600;
/** Same height and lip as "Купить TWA" (BuyTwaButton: GoldPill depth wp(5), min wp(64)). */
const HEIGHT = wp(64);
const DEPTH = wp(5);

/**
 * "Ваша реклама в приложении!" — David's slot for advertisers on the balance
 * card. A white 3D tab in the same style as "Купить TWA" (face, darker lip
 * below, inner rim, gloss) that grows out of the card's left edge: square on
 * the left, round on the right. Same height as "Купить TWA"; text on the
 * left, aligned with the card's text above, a big bullhorn leaning out over
 * the top-right corner. It presses from its left edge, so it never lifts
 * off the card edge. A glossy bullhorn gives a short shake every few seconds.
 * The parent places it flush with the card edge (negative left margin).
 */
export function AdvertiseTile({ line1, line2, onPress, accessibilityLabel }: Props) {
  const shake = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(1)).current;
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const step = (toValue: number, duration: number) =>
      Animated.timing(shake, {
        toValue,
        duration,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      });
    const run = () => {
      Animated.sequence([step(1, 90), step(-1, 140), step(0.6, 120), step(0, 160)]).start(() => {
        if (alive) timer = setTimeout(run, WIGGLE_EVERY_MS);
      });
    };
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduce) => {
        if (alive && !reduce) timer = setTimeout(run, 1200);
      })
      .catch(() => {});
    return () => {
      alive = false;
      if (timer) clearTimeout(timer);
    };
  }, [shake]);

  const pressTo = (toValue: number) =>
    Animated.spring(press, { toValue, friction: 6, tension: 220, useNativeDriver: true }).start();

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== size.w || height !== size.h) setSize({ w: width, h: height });
  };

  const rotate = shake.interpolate({ inputRange: [-1, 1], outputRange: ['-10deg', '10deg'] });
  const scale = shake.interpolate({ inputRange: [-1, 0, 1], outputRange: [1.06, 1, 1.06] });
  const { w, h } = size;
  const faceH = Math.max(0, h - DEPTH);
  const r = faceH / 2;
  // square on the left (flush with the card edge), round on the right
  const tab = (y: number, height: number, inset = 0) => {
    const x1 = w - inset;
    const rr = Math.max(0, r - inset);
    return (
      `M ${-1} ${y + inset} H ${x1 - rr} ` +
      `A ${rr} ${rr} 0 0 1 ${x1 - rr} ${y + height - inset} H ${-1} Z`
    );
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => pressTo(0.96)}
      onPressOut={() => pressTo(1)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `${line1} ${line2}`}
      hitSlop={6}>
      <Animated.View
        onLayout={onLayout}
        style={[styles.tab, { transformOrigin: 'left center', transform: [{ scale: press }] }]}>
        {w > 0 && (
          <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <LinearGradient id="atLip" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#9FB9E3" />
                <Stop offset="1" stopColor="#6F8FC6" />
              </LinearGradient>
              <LinearGradient id="atFace" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#FFFFFF" />
                <Stop offset="0.55" stopColor="#F6F9FF" />
                <Stop offset="1" stopColor="#DCE8FB" />
              </LinearGradient>
              <LinearGradient id="atGloss" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
                <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            {/* lip */}
            <Path d={tab(DEPTH, faceH)} fill="url(#atLip)" />
            {/* face */}
            <Path d={tab(0, faceH)} fill="url(#atFace)" stroke="#AFC6EA" strokeWidth={1.5} />
            {/* inner light rim */}
            <Path d={tab(0, faceH, 3)} fill="none" stroke="#FFFFFF" strokeWidth={1.5} />
            {/* gloss over the top half */}
            <Path d={tab(3, faceH * 0.42, 0)} fill="url(#atGloss)" opacity={0.7} />
          </Svg>
        )}
        <View style={[styles.row, { paddingBottom: DEPTH }]}>
          <View style={styles.text}>
            <Text style={styles.line1} numberOfLines={1}>
              {line1}
            </Text>
            <View style={styles.marker}>
              <Text style={styles.line2} numberOfLines={1}>
                {line2}
              </Text>
            </View>
          </View>
        </View>
        {/* the bullhorn is bigger than the tab and leans out over its top edge */}
        <Animated.View
          pointerEvents="none"
          style={[styles.megaphone, { transform: [{ rotate }, { scale }] }]}>
          <Megaphone3D size={MEGA} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

// Text starts on the same line as "Ваш баланс" and the amount above it (the
// card's own padding, wp(20), since the tab starts at the card edge). The
// bullhorn is bigger than the tab and leans out over its top-right corner,
// like the "-%" tag on "Купить TWA", so the text gets the full width below it.
const PAD_LEFT = wp(20);
const MEGA = wp(44);
const PAD_RIGHT = wp(10);

const styles = StyleSheet.create({
  tab: {
    minHeight: HEIGHT,
    justifyContent: 'center',
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: wp(8),
    paddingLeft: PAD_LEFT,
    paddingRight: PAD_RIGHT,
  },
  megaphone: { position: 'absolute', right: wp(1), top: -wp(18) },
  text: { flex: 1, alignItems: 'flex-start', gap: wp(4) },
  line1: { fontSize: fontSize(13), fontWeight: '900', color: '#0F2A5C' },
  // pink marker with a darker lip, the same 3D language as the buttons
  marker: {
    paddingHorizontal: wp(5),
    paddingTop: wp(2),
    paddingBottom: wp(1.5),
    borderRadius: wp(6),
    backgroundColor: '#F0168A',
    borderBottomWidth: wp(2),
    borderBottomColor: '#A8005A',
  },
  line2: { fontSize: fontSize(11), fontWeight: '900', color: '#FFFFFF' },
});
