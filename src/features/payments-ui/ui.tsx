import React from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';
import { ChevronRight } from 'lucide-react-native';
import { PulsePressable } from '@/shared/ui/PressPulse';
import { wp, hp, fontSize } from '@/shared/lib/responsive';

/**
 * Shared look of the payment screens from David's mockups (07.11): a light
 * sky with sea waves at the bottom, a photo hero with the title on a blue
 * fade, glossy blue primary buttons and white secondary ones.
 */

/** Light sky and two soft waves along the bottom edge. Put first in the screen. */
export function SkyBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#DCEEFF', '#EEF7FF', '#F7FBFF']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.waves}>
        <Svg width="100%" height="100%" viewBox="0 0 400 120" preserveAspectRatio="none">
          <Defs>
            <SvgGradient id="wv1" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#9FD3FF" stopOpacity={0.55} />
              <Stop offset="1" stopColor="#4FA8F5" stopOpacity={0.55} />
            </SvgGradient>
            <SvgGradient id="wv2" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#CDE8FF" stopOpacity={0.9} />
              <Stop offset="1" stopColor="#8CC8FF" stopOpacity={0.9} />
            </SvgGradient>
          </Defs>
          <Path d="M0 40 C 80 10, 160 70, 240 40 S 360 20, 400 36 V120 H0 Z" fill="url(#wv1)" />
          <Path d="M0 70 C 90 45, 170 95, 260 66 S 370 55, 400 70 V120 H0 Z" fill="url(#wv2)" />
        </Svg>
      </View>
    </View>
  );
}

/** Photo banner: the picture on the right, a blue fade on the left with the copy. */
export function PhotoHero({
  source,
  icon,
  title,
  highlight,
  text,
  chips,
  style,
}: {
  source: ImageSourcePropType;
  icon?: React.ReactNode;
  title: string;
  /** Second title line on a yellow marker ("полностью", "в рассрочку"). */
  highlight?: string;
  text?: string;
  chips?: { icon: React.ReactNode; label: string }[];
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.heroShadow, style]}>
      <ImageBackground
        source={source}
        style={styles.hero}
        imageStyle={styles.heroImage}
        resizeMode="cover">
        <LinearGradient
          colors={['rgba(8, 72, 190, 0.94)', 'rgba(14, 110, 230, 0.72)', 'rgba(14, 110, 230, 0)']}
          locations={[0, 0.5, 0.85]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.heroCopy}>
          {icon ? <View style={styles.heroIcon}>{icon}</View> : null}
          <Text style={styles.heroTitle} numberOfLines={2} adjustsFontSizeToFit>
            {title}
          </Text>
          {highlight ? (
            <View style={styles.heroMark}>
              <Text style={styles.heroMarkText} numberOfLines={1} adjustsFontSizeToFit>
                {highlight}
              </Text>
            </View>
          ) : null}
          {text ? (
            <Text style={styles.heroText} numberOfLines={3}>
              {text}
            </Text>
          ) : null}
        </View>
        {chips?.length ? (
          <View style={styles.chips}>
            {chips.map((c, i) => (
              <View key={c.label} style={[styles.chip, i > 0 && styles.chipSep]}>
                <View style={styles.chipIcon}>{c.icon}</View>
                <Text style={styles.chipText} numberOfLines={3}>
                  {c.label}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </ImageBackground>
    </View>
  );
}

/** Glossy blue pill: icon on the left, label, chevron on the right. */
export function PrimaryButton({
  label,
  icon,
  onPress,
  disabled,
  loading,
  style,
}: {
  label: string;
  icon?: React.ReactNode;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <PulsePressable
      onPress={onPress}
      disabled={disabled || loading}
      ringRadius={wp(26)}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!(disabled || loading) }}
      style={[styles.primaryShadow, (disabled || loading) && styles.dim, style]}>
      <LinearGradient
        colors={['#3B9BFF', '#1673E6', '#0B55C8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.primary}>
        <View style={styles.primaryGloss} pointerEvents="none" />
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <>
            {icon ? <View style={styles.btnIcon}>{icon}</View> : null}
            <Text style={styles.primaryText} numberOfLines={1} adjustsFontSizeToFit>
              {label}
            </Text>
            <ChevronRight size={wp(22)} color="#FFFFFF" strokeWidth={2.8} />
          </>
        )}
      </LinearGradient>
    </PulsePressable>
  );
}

/** White pill with a blue icon and dark-blue label. */
export function SecondaryButton({
  label,
  icon,
  onPress,
  style,
}: {
  label: string;
  icon?: React.ReactNode;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <PulsePressable
      onPress={onPress}
      ringRadius={wp(26)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.secondary, style]}>
      {icon ? <View style={styles.btnIcon}>{icon}</View> : null}
      <Text style={styles.secondaryText} numberOfLines={1} adjustsFontSizeToFit>
        {label}
      </Text>
      <ChevronRight size={wp(22)} color="#1673E6" strokeWidth={2.6} />
    </PulsePressable>
  );
}

/** Section label with a small blue icon tile ("К оплате", "Способ оплаты"). */
export function SectionLabel({ icon, children }: { icon: React.ReactNode; children: string }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionIcon}>{icon}</View>
      <Text style={styles.sectionText}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  waves: { position: 'absolute', left: 0, right: 0, bottom: 0, height: hp(120) },

  heroShadow: {
    borderRadius: wp(24),
    shadowColor: '#0B55C8',
    shadowOpacity: 0.25,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  hero: { minHeight: hp(170), borderRadius: wp(24), overflow: 'hidden', justifyContent: 'center' },
  heroImage: { borderRadius: wp(24) },
  heroCopy: { width: '62%', paddingLeft: wp(16), paddingVertical: hp(16), gap: hp(4) },
  heroIcon: {
    width: wp(44),
    height: wp(44),
    borderRadius: wp(12),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.7)',
    marginBottom: hp(4),
  },
  heroTitle: {
    fontSize: fontSize(26),
    lineHeight: fontSize(30),
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 30, 90, 0.35)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  heroMark: {
    alignSelf: 'flex-start',
    paddingHorizontal: wp(10),
    paddingVertical: hp(2),
    borderRadius: wp(10),
    backgroundColor: '#FFD60A',
    transform: [{ rotate: '-2deg' }],
  },
  heroMarkText: { fontSize: fontSize(24), fontWeight: '900', color: '#0B2A6B' },
  heroText: {
    marginTop: hp(4),
    fontSize: fontSize(13),
    lineHeight: fontSize(18),
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.95)',
  },
  chips: {
    flexDirection: 'row',
    marginHorizontal: wp(10),
    marginBottom: hp(10),
    paddingVertical: hp(8),
    borderRadius: wp(16),
    backgroundColor: 'rgba(5, 40, 120, 0.45)',
  },
  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(6),
    paddingHorizontal: wp(8),
  },
  chipSep: { borderLeftWidth: 1, borderLeftColor: 'rgba(255, 255, 255, 0.35)' },
  chipIcon: {
    width: wp(24),
    height: wp(24),
    borderRadius: wp(12),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  chipText: {
    flex: 1,
    fontSize: fontSize(11),
    lineHeight: fontSize(14),
    fontWeight: '700',
    color: '#FFFFFF',
  },

  primaryShadow: {
    borderRadius: wp(26),
    shadowColor: '#0B55C8',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  primary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(10),
    minHeight: hp(58),
    paddingHorizontal: wp(18),
    borderRadius: wp(26),
    overflow: 'hidden',
  },
  primaryGloss: {
    position: 'absolute',
    left: wp(10),
    right: wp(10),
    top: 2,
    height: '42%',
    borderRadius: wp(22),
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  primaryText: {
    flexShrink: 1,
    flexGrow: 1,
    fontSize: fontSize(18),
    fontWeight: '800',
    color: '#FFFFFF',
  },
  dim: { opacity: 0.55 },
  btnIcon: { alignItems: 'center', justifyContent: 'center' },
  secondary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(10),
    minHeight: hp(54),
    paddingHorizontal: wp(18),
    borderRadius: wp(26),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D6E6FF',
    shadowColor: '#1D6FE0',
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  secondaryText: {
    flexShrink: 1,
    flexGrow: 1,
    fontSize: fontSize(16),
    fontWeight: '800',
    color: '#0B2A6B',
  },

  section: { flexDirection: 'row', alignItems: 'center', gap: wp(8), marginBottom: hp(8) },
  sectionIcon: {
    width: wp(30),
    height: wp(30),
    borderRadius: wp(9),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E1EFFF',
  },
  sectionText: { fontSize: fontSize(16), fontWeight: '800', color: '#0B2A6B' },
});
