import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PulsePressable } from '@/shared/ui/PressPulse';
import { Megaphone3D } from '@/shared/ui/three-d';
import { wp, hp, fontSize } from '@/shared/lib/responsive';

type Props = {
  /** "Реклама" — small yellow tag. */
  tag: string;
  /** "Ваша реклама". */
  line1: string;
  /** "здесь!" — on a pink marker. */
  line2: string;
  onPress: () => void;
  accessibilityLabel?: string;
};

const WIGGLE_EVERY_MS = 3600;

/**
 * "Ваша реклама здесь!" — David's slot for advertisers on the balance card,
 * after his sample: a white tab that grows out of the card's left edge (square
 * on the left, rounded on the right), a big glossy 3D megaphone, a yellow
 * "Реклама" tag and the text on a pink marker. The megaphone gives a short
 * shake every few seconds. A tap opens a chat with a ready message.
 * The parent places it flush with the card edge (negative left margin).
 */
export function AdvertiseTile({ tag, line1, line2, onPress, accessibilityLabel }: Props) {
  const shake = useRef(new Animated.Value(0)).current;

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

  const rotate = shake.interpolate({ inputRange: [-1, 1], outputRange: ['-10deg', '10deg'] });
  const scale = shake.interpolate({ inputRange: [-1, 0, 1], outputRange: [1.06, 1, 1.06] });

  return (
    <PulsePressable
      onPress={onPress}
      ringRadius={wp(18)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `${line1} ${line2}`}
      style={styles.tile}>
      <LinearGradient
        colors={['#FFFFFF', '#EEF5FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View style={[styles.megaphone, { transform: [{ rotate }, { scale }] }]}>
        <Megaphone3D size={wp(38)} />
      </Animated.View>
      <View style={styles.text}>
        <View style={styles.tag}>
          <Text style={styles.tagText} numberOfLines={1}>
            {tag}
          </Text>
        </View>
        <Text style={styles.line1} numberOfLines={1}>
          {line1}
        </Text>
        <View style={styles.marker}>
          <Text style={styles.line2} numberOfLines={1}>
            {line2}
          </Text>
        </View>
      </View>
    </PulsePressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(3),
    minHeight: hp(64),
    paddingLeft: wp(5),
    paddingRight: wp(5),
    paddingVertical: hp(7),
    overflow: 'hidden',
    borderTopRightRadius: wp(18),
    borderBottomRightRadius: wp(18),
    backgroundColor: '#FFFFFF',
    shadowColor: '#0B3B8C',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  megaphone: { width: wp(36), alignItems: 'center' },
  text: { flex: 1, alignItems: 'flex-start', gap: hp(2) },
  tag: {
    paddingHorizontal: wp(6),
    paddingVertical: hp(1),
    borderRadius: wp(6),
    backgroundColor: '#FFD43B',
  },
  tagText: { fontSize: fontSize(9.5), fontWeight: '800', color: '#1E293B' },
  line1: { fontSize: fontSize(11.5), fontWeight: '900', color: '#0F2A5C' },
  marker: {
    paddingHorizontal: wp(6),
    paddingVertical: hp(1),
    borderRadius: wp(6),
    backgroundColor: '#E6007E',
  },
  line2: { fontSize: fontSize(12.5), fontWeight: '900', color: '#FFFFFF' },
});
