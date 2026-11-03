import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronRight, Plane } from 'lucide-react-native';
import { wp, hp, fontSize } from '@/shared/lib/responsive';

type Props = {
  /** Localised verb — "Купить" / "Купити" / "Buy". "TWA" stays as is. */
  label: string;
  onPress: () => void;
};

/**
 * "Buy TWA" on the balance card. Users read the old blue graphic as a
 * picture, not a button (it blended into the blue card), so this one is
 * built in code: warm yellow pill, coin stack, red "-%" badge and a slow
 * glow pulse — the only yellow object on the card, it reads as the action.
 * Drawn, not a PNG, so the text follows the app language and stays sharp.
 */
export function BuyTwaButton({ label, onPress }: Props) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const glowOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.6] });
  const glowScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1.04] });

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label} TWA`}
      style={styles.wrapper}>
      <Animated.View
        pointerEvents="none"
        style={[styles.glow, { opacity: glowOpacity, transform: [{ scale: glowScale }] }]}
      />
      <LinearGradient
        colors={['#FFE45C', '#FFC21A', '#FFA800']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.pill}>
        <View style={styles.coins} pointerEvents="none">
          <View style={[styles.coin, styles.coinBack]} />
          <View style={[styles.coin, styles.coinFront]}>
            <Plane size={wp(13)} color="#FFFFFF" strokeWidth={2.6} />
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>-%</Text>
          </View>
        </View>

        <View style={styles.textBox}>
          <Text style={styles.label} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
            {label}
          </Text>
          <Text style={styles.twa} numberOfLines={1}>
            TWA
          </Text>
        </View>

        <View style={styles.arrow}>
          <ChevronRight size={wp(16)} color="#FFFFFF" strokeWidth={3} />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const COIN = wp(30);

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    minHeight: hp(56),
    justifyContent: 'center',
  },
  glow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: wp(22),
    backgroundColor: '#FFD233',
    // iOS draws a coloured halo from the shadow; on Android the scaled,
    // semi-transparent layer itself is the halo.
    shadowColor: '#FFC21A',
    shadowOpacity: 0.9,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: hp(56),
    borderRadius: wp(18),
    paddingLeft: wp(8),
    paddingRight: wp(8),
    borderWidth: 1.5,
    borderColor: '#FFF3B0',
    elevation: 4,
  },
  coins: {
    width: COIN + wp(8),
    height: COIN + wp(6),
    justifyContent: 'center',
  },
  coin: {
    position: 'absolute',
    width: COIN,
    height: COIN,
    borderRadius: COIN / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#BFE6FF',
  },
  coinBack: {
    left: 0,
    top: wp(6),
    backgroundColor: '#1A7FD6',
  },
  coinFront: {
    left: wp(6),
    top: 0,
    backgroundColor: '#2E9BF0',
  },
  badge: {
    position: 'absolute',
    right: -wp(4),
    top: -wp(6),
    backgroundColor: '#EF233C',
    borderRadius: wp(6),
    paddingHorizontal: wp(4),
    paddingVertical: 1,
    transform: [{ rotate: '-10deg' }],
  },
  badgeText: {
    fontSize: fontSize(10),
    fontWeight: '900',
    color: '#FFFFFF',
  },
  textBox: {
    flex: 1,
    paddingLeft: wp(6),
    justifyContent: 'center',
  },
  label: {
    fontSize: fontSize(13),
    fontWeight: '800',
    color: '#152A4D',
    lineHeight: fontSize(15),
  },
  twa: {
    fontSize: fontSize(18),
    fontWeight: '900',
    color: '#152A4D',
    lineHeight: fontSize(20),
    letterSpacing: 0.3,
  },
  arrow: {
    width: wp(28),
    height: wp(28),
    borderRadius: wp(14),
    backgroundColor: '#1E6FE0',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
