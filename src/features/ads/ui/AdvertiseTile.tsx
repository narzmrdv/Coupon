import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { PulsePressable } from '@/shared/ui/PressPulse';
import { Megaphone3D } from '@/shared/ui/three-d';
import { wp, hp, fontSize } from '@/shared/lib/responsive';

type Props = {
  /** "Ваша реклама". */
  line1: string;
  /** "может быть тут!" — on a pink marker. */
  line2: string;
  onPress: () => void;
  accessibilityLabel?: string;
};

const WIGGLE_EVERY_MS = 3600;

/**
 * "Ваша реклама может быть тут!" — David's slot for advertisers on the
 * balance card, left of "Купить TWA". A round badge with a glossy 3D
 * megaphone sits centred on the top edge and the text is centred under it,
 * so the tile stays symmetric; the megaphone gives a short shake every few
 * seconds. A tap opens a chat with a ready message for the advertiser.
 */
export function AdvertiseTile({ line1, line2, onPress, accessibilityLabel }: Props) {
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = () => {
      Animated.sequence([
        Animated.timing(shake, {
          toValue: 1,
          duration: 90,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(shake, {
          toValue: -1,
          duration: 140,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(shake, {
          toValue: 0.6,
          duration: 120,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(shake, {
          toValue: 0,
          duration: 160,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start(() => {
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

  const rotate = shake.interpolate({ inputRange: [-1, 1], outputRange: ['-12deg', '12deg'] });
  const scale = shake.interpolate({ inputRange: [-1, 0, 1], outputRange: [1.06, 1, 1.06] });

  return (
    <PulsePressable
      onPress={onPress}
      ringRadius={wp(16)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `${line1} ${line2}`}
      style={styles.tile}>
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
      <View pointerEvents="none" style={styles.badge}>
        <Animated.View style={{ transform: [{ rotate }, { scale }] }}>
          <Megaphone3D size={wp(26)} sparks={false} />
        </Animated.View>
      </View>
    </PulsePressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    justifyContent: 'center',
    minHeight: hp(56),
    paddingHorizontal: wp(6),
    paddingTop: hp(13),
    paddingBottom: hp(7),
    borderRadius: wp(16),
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    shadowColor: '#0B3B8C',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  // round badge centred on the top edge
  badge: {
    position: 'absolute',
    top: -wp(15),
    alignSelf: 'center',
    width: wp(30),
    height: wp(30),
    borderRadius: wp(15),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
  },
  text: { alignItems: 'center', gap: hp(3) },
  line1: { fontSize: fontSize(12.5), fontWeight: '800', color: '#0F2A5C' },
  marker: {
    paddingHorizontal: wp(5),
    paddingVertical: hp(1),
    borderRadius: wp(5),
    backgroundColor: '#E6007E',
  },
  line2: { fontSize: fontSize(11), fontWeight: '800', color: '#FFFFFF' },
});
