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
  /** "Реклама" — tag next to the bullhorn. */
  tag: string;
  /** "Ваша реклама". */
  line1: string;
  /** "в приложении!" — on a pink marker. */
  line2: string;
  onPress: () => void;
  accessibilityLabel?: string;
};

const WIGGLE_EVERY_MS = 3600;
/**
 * A bit taller than "Купить TWA" (wp(64)): the row aligns both buttons at the
 * bottom, so the tab grows upwards. Same lip depth as the GoldPill (wp(5)).
 */
const HEIGHT = wp(84);
const DEPTH = wp(5);
/** The right end is rounded, not a half-circle — the tab is tall now. */
const RADIUS = wp(22);
/** Room under the tab for its drawn shadow. */
const SHADOW = wp(12);
/** Tile width the text sizes are drawn for (393pt phone), with room to spare
 *  for wider system fonts (Android Roboto runs wider than iOS). */
const FIT_WIDTH = 134;

/**
 * "Ваша реклама в приложении!" — David's slot for advertisers on the balance
 * card. A white 3D tab in the same style as "Купить TWA" (face, darker lip
 * below, inner rim, gloss, a soft shadow in its own shape), rounded on all
 * four corners (David, 05.11: "чтобы обрезано не было"). Everything is
 * centred: the bullhorn with the "Реклама" tag on top, then "Ваша реклама"
 * and the pink "в приложении!" marker. The bullhorn gives a short shake every
 * few seconds.
 */
export function AdvertiseTile({ tag, line1, line2, onPress, accessibilityLabel }: Props) {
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
  const scale = shake.interpolate({ inputRange: [-1, 0, 1], outputRange: [1.08, 1, 1.08] });
  const { w, h } = size;
  const faceH = Math.max(0, h - DEPTH);
  // The tile is ~134pt wide on a 393pt phone; on narrower phones the text
  // shrinks with it so "Ваша реклама" never gets cut.
  const k = w > 0 ? Math.min(1, w / FIT_WIDTH) : 1;
  // rounded rectangle, all four corners
  const tab = (y: number, height: number, inset = 0) => {
    const x0 = inset;
    const x1 = w - inset;
    const top = y + inset;
    const bottom = y + height - inset;
    const r = Math.max(0, Math.min(RADIUS - inset, (bottom - top) / 2));
    return (
      `M ${x0 + r} ${top} H ${x1 - r} A ${r} ${r} 0 0 1 ${x1} ${top + r} ` +
      `V ${bottom - r} A ${r} ${r} 0 0 1 ${x1 - r} ${bottom} H ${x0 + r} ` +
      `A ${r} ${r} 0 0 1 ${x0} ${bottom - r} V ${top + r} A ${r} ${r} 0 0 1 ${x0 + r} ${top} Z`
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
      <Animated.View onLayout={onLayout} style={[styles.tab, { transform: [{ scale: press }] }]}>
        {w > 0 && (
          <Svg width={w} height={h + SHADOW} style={styles.art} pointerEvents="none">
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
            {/* soft shadow in the tab's own shape (a view shadow would be a
                rectangle on Android): a few offset layers fading out */}
            {[
              [9, 0.05],
              [6, 0.08],
              [3.5, 0.12],
            ].map(([dy, o]) => (
              <Path key={dy} d={tab(DEPTH + dy, faceH)} fill="#0B2E73" opacity={o} />
            ))}
            {/* lip */}
            <Path d={tab(DEPTH, faceH)} fill="url(#atLip)" />
            {/* face */}
            <Path d={tab(0, faceH)} fill="url(#atFace)" stroke="#AFC6EA" strokeWidth={1.5} />
            {/* inner light rim */}
            <Path d={tab(0, faceH, 3)} fill="none" stroke="#FFFFFF" strokeWidth={1.5} />
            {/* gloss over the top half */}
            <Path d={tab(3, faceH * 0.4, 4)} fill="url(#atGloss)" opacity={0.7} />
          </Svg>
        )}
        <View style={[styles.content, { paddingBottom: DEPTH + wp(7) }]}>
          <View style={styles.head}>
            <Animated.View style={{ transform: [{ rotate }, { scale }] }}>
              <Megaphone3D size={wp(30)} />
            </Animated.View>
            <View style={styles.tag}>
              <Text style={[styles.tagText, { fontSize: fontSize(10.5) * k }]} numberOfLines={1}>
                {tag}
              </Text>
            </View>
          </View>
          <Text
            style={[styles.line1, { fontSize: fontSize(14) * k }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}>
            {line1}
          </Text>
          <View style={styles.marker}>
            <Text
              style={[styles.line2, { fontSize: fontSize(12) * k }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}>
              {line2}
            </Text>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tab: {
    minHeight: HEIGHT,
    justifyContent: 'center',
  },
  art: { position: 'absolute', left: 0, top: 0 },
  // centred column; equal margins left and right of the white shape
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(3),
    paddingTop: wp(6),
    paddingHorizontal: wp(8),
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: wp(3) },
  tag: {
    paddingHorizontal: wp(6),
    paddingTop: wp(1.5),
    paddingBottom: wp(1),
    borderRadius: wp(6),
    backgroundColor: '#FFD43B',
    borderBottomWidth: wp(2),
    borderBottomColor: '#D99A00',
  },
  tagText: { fontSize: fontSize(10.5), fontWeight: '900', color: '#3A2400' },
  line1: { fontSize: fontSize(14), fontWeight: '900', color: '#0F2A5C' },
  // pink marker with a darker lip, the same 3D language as the buttons
  marker: {
    paddingHorizontal: wp(6),
    paddingTop: wp(2),
    paddingBottom: wp(1.5),
    borderRadius: wp(7),
    backgroundColor: '#F0168A',
    borderBottomWidth: wp(2),
    borderBottomColor: '#A8005A',
  },
  line2: { fontSize: fontSize(12), fontWeight: '900', color: '#FFFFFF' },
});
