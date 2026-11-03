import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { wp, fontSize } from '@/shared/lib/responsive';
import { ArrowBall, CoinStack, DiscountTag, GoldPill } from '@/shared/ui/three-d';

type Props = {
  /** Localised verb — "Купить" / "Купити" / "Buy". "TWA" stays as is. */
  label: string;
  onPress: () => void;
};

/**
 * "Buy TWA" on the balance card, after David's mockup: glossy yellow 3D
 * pill, blue coin stack with a red "-%" tag hanging over the left edge,
 * big navy "Купить / TWA" and a blue arrow ball. Users read the old blue
 * graphic as a picture; this is the only warm object on the blue card.
 * Drawn in SVG — text follows the app language and stays sharp.
 */
export function BuyTwaButton({ label, onPress }: Props) {
  const press = useRef(new Animated.Value(1)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  // Slow, soft breathing halo — the button sits on the home screen, so it
  // must invite without nagging.
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const pressTo = (v: number) =>
    Animated.timing(press, {
      toValue: v,
      duration: 140,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => pressTo(0.96)}
      onPressOut={() => pressTo(1)}
      accessibilityRole="button"
      accessibilityLabel={`${label} TWA`}
      hitSlop={6}>
      <Animated.View style={{ transform: [{ scale: press }] }}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.halo,
            {
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.75] }),
              transform: [
                { scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1.05] }) },
              ],
            },
          ]}
        />
        <GoldPill depth={wp(5)} style={styles.pill}>
          <View style={styles.row}>
            <View style={styles.coins}>
              <CoinStack size={wp(54)} tone="blue" />
              <View style={styles.tag}>
                <DiscountTag size={wp(30)} />
              </View>
            </View>
            <View style={styles.textBox}>
              <Text
                style={styles.label}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}>
                {label}
              </Text>
              <Text
                style={styles.twa}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}>
                TWA
              </Text>
            </View>
            <ArrowBall size={wp(30)} />
          </View>
        </GoldPill>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  halo: {
    position: 'absolute',
    left: wp(2),
    right: wp(2),
    top: wp(2),
    bottom: wp(4),
    borderRadius: wp(40),
    backgroundColor: 'rgba(255, 214, 46, 0.45)',
    shadowColor: '#FFC21A',
    shadowOpacity: 1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
  },
  pill: {
    minHeight: wp(62),
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: wp(8),
  },
  coins: {
    // Sits on the left of the pill, just touching its edge, as in the mockup.
    marginLeft: wp(1),
    marginTop: wp(2),
  },
  tag: {
    position: 'absolute',
    left: wp(2),
    top: -wp(15),
  },
  textBox: {
    flex: 1,
    paddingLeft: wp(2),
    paddingRight: wp(4),
  },
  label: {
    fontSize: fontSize(17),
    fontWeight: '900',
    color: '#0E2350',
    lineHeight: fontSize(19),
  },
  twa: {
    fontSize: fontSize(24),
    fontWeight: '900',
    color: '#0E2350',
    lineHeight: fontSize(26),
    letterSpacing: 0.3,
  },
});
