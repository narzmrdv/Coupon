import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { wp, fontSize } from '@/shared/lib/responsive';
import { ArrowBall, CoinStack, DiscountTag, GoldPill } from '@/shared/ui/three-d';
import { GAME_FONT } from '@/shared/ui/fonts';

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
              <CoinStack size={wp(58)} tone="blue" />
              <View style={styles.tag}>
                <DiscountTag size={wp(36)} />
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
            <ArrowBall size={wp(32)} />
          </View>
        </GoldPill>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  halo: {
    position: 'absolute',
    left: wp(4),
    right: wp(4),
    top: wp(4),
    bottom: wp(6),
    borderRadius: wp(40),
    backgroundColor: 'rgba(255, 214, 46, 0.4)',
    shadowColor: '#FFC21A',
    shadowOpacity: 1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
  },
  pill: {
    minHeight: wp(64),
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    // Inner padding keeps the coins and the arrow off the rim, as in the mockup.
    paddingLeft: wp(12),
    paddingRight: wp(13),
  },
  coins: {
    // The coin drawing sits ~3.5/52 below its box centre; lift it so the
    // stack is optically centred on the pill face.
    marginTop: -wp(5),
  },
  tag: {
    position: 'absolute',
    left: -wp(4),
    top: -wp(14),
  },
  textBox: {
    flex: 1,
    paddingLeft: wp(2),
    paddingRight: wp(2),
  },
  label: {
    fontFamily: GAME_FONT,
    fontSize: fontSize(16),
    lineHeight: fontSize(19),
    color: '#12285A',
  },
  twa: {
    fontFamily: GAME_FONT,
    fontSize: fontSize(27),
    lineHeight: fontSize(28),
    color: '#12285A',
    letterSpacing: 0.3,
  },
});
