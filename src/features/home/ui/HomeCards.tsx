import React, { useState } from 'react';
import {
  ImageBackground,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';
import { ChevronRight } from 'lucide-react-native';
import { PulsePressable, useBreathe } from '@/shared/ui/PressPulse';
import { wp, hp, fontSize } from '@/shared/lib/responsive';
import { Megaphone3D } from '@/shared/ui/three-d';
import { CalendarPercent3D, CalendarPercentGlyph, MarketBag3D } from './icons';

/**
 * Home-screen cards from David's mockups (07.11 and 09.11). Art lives in
 * assets/home (built by scripts/home-art), every word is real text so it
 * translates and stays sharp. Each card measures its own width and derives
 * its height from the art's aspect, so nothing is cropped on any phone.
 */

function useWidth(): [number, (e: LayoutChangeEvent) => void] {
  const [w, setW] = useState(0);
  return [w, (e) => setW(Math.round(e.nativeEvent.layout.width))];
}

/* ───────────────────────────── Balance ──────────────────────────────────── */

const BALANCE_ASPECT = 440 / 1500;

/** Sky pill: heart trail on the left, balance in the middle, plane on the right. */
export function BalanceHero({
  label,
  amount,
  unit,
}: {
  label: string;
  amount: string;
  unit: string;
}) {
  const [w, onLayout] = useWidth();
  const h = w * BALANCE_ASPECT;
  return (
    <View style={styles.balanceShadow} onLayout={onLayout}>
      {w > 0 && (
        <ImageBackground
          source={require('../../../../assets/home/balance_sky.jpg')}
          style={{ width: w, height: h }}
          imageStyle={{ borderRadius: h / 2 }}
          accessibilityRole="summary"
          accessibilityLabel={`${label}: ${amount} ${unit}`}>
          <View style={[styles.balanceText, { left: w * 0.275, width: w * 0.3, height: h }]}>
            <Text style={styles.balanceLabel} numberOfLines={1}>
              {label}
            </Text>
            <View style={styles.balanceRow}>
              <Text
                style={styles.balanceAmount}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}>
                {amount}
                <Text style={styles.balanceUnit}> {unit}</Text>
              </Text>
            </View>
          </View>
          <View
            style={[styles.balanceDivider, { left: w * 0.6, top: h * 0.24, height: h * 0.52 }]}
          />
        </ImageBackground>
      )}
    </View>
  );
}

/* ───────────────────────────── Action tile ──────────────────────────────── */

/** White glass tile: icon on the left, two lines of text. */
export function HomeTile({
  icon,
  title,
  subtitle,
  subtitleTone = 'blue',
  onPress,
  muted,
  accessibilityLabel,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  subtitleTone?: 'blue' | 'grey';
  onPress?: () => void;
  muted?: boolean;
  accessibilityLabel?: string;
}) {
  const body = (
    <>
      <View style={styles.tileIcon}>{icon}</View>
      <View style={styles.tileText}>
        <Text
          style={[styles.tileTitle, muted && styles.tileTitleMuted]}
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.75}>
          {title}
        </Text>
        {!!subtitle && (
          <Text
            style={[styles.tileSub, subtitleTone === 'grey' && styles.tileSubGrey]}
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.75}>
            {subtitle}
          </Text>
        )}
      </View>
    </>
  );
  // the outer View takes the row's share; PulsePressable styles its inner view
  if (!onPress) {
    return (
      <View style={styles.cell}>
        <View
          style={[styles.tile, muted && styles.tileMuted]}
          accessibilityLabel={accessibilityLabel}>
          {body}
        </View>
      </View>
    );
  }
  return (
    <View style={styles.cell}>
      <PulsePressable
        onPress={onPress}
        ringRadius={wp(20)}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? `${title} ${subtitle ?? ''}`}
        containerStyle={styles.cell}
        style={[styles.tile, muted && styles.tileMuted]}>
        {body}
      </PulsePressable>
    </View>
  );
}

/* ───────────────────────────── TWA Market ───────────────────────────────── */

const MARKET_ASPECT = 420 / 1500;

function GoldArrowBall({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        <RadialGradient id="gabFill" cx="0.4" cy="0.3" r="0.8">
          <Stop offset="0" stopColor="#FFE680" />
          <Stop offset="0.6" stopColor="#FFB800" />
          <Stop offset="1" stopColor="#E07800" />
        </RadialGradient>
      </Defs>
      <Circle cx={16} cy={17.2} r={14.5} fill="#A84F00" />
      <Circle cx={16} cy={15.6} r={14.5} fill="url(#gabFill)" stroke="#FFF3C4" strokeWidth={1} />
      <Ellipse cx={13} cy={8.6} rx={7} ry={3} fill="#FFFFFF" fillOpacity={0.5} />
      <Path
        d="M13.5 9.6 L19.5 15.6 L13.5 21.6"
        stroke="#FFFFFF"
        strokeWidth={3.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

export function MarketBanner({
  line1,
  line2,
  onPress,
}: {
  line1: string;
  line2: string;
  onPress: () => void;
}) {
  const [w, onLayout] = useWidth();
  const h = Math.max(w * MARKET_ASPECT, hp(96));
  return (
    <View onLayout={onLayout} style={styles.marketShadow}>
      {w > 0 && (
        <PulsePressable
          onPress={onPress}
          ringRadius={wp(22)}
          accessibilityRole="button"
          accessibilityLabel={`TWA Market. ${line1}. ${line2}`}
          style={{ width: w, height: h }}>
          <ImageBackground
            source={require('../../../../assets/home/market_bg.jpg')}
            style={[styles.marketCard, { height: h }]}
            imageStyle={{ borderRadius: wp(22) }}
            resizeMode="cover">
            <View style={styles.marketBag}>
              <MarketBag3D size={h * 0.66} />
            </View>
            <View style={styles.marketText}>
              <Text style={styles.marketTitle} numberOfLines={1} adjustsFontSizeToFit>
                TWA <Text style={styles.marketTitleGold}>Market</Text>
              </Text>
              <View style={styles.marketPill}>
                <Text style={styles.marketPillText} numberOfLines={1} adjustsFontSizeToFit>
                  {line1}
                </Text>
                <Text style={styles.marketPillText} numberOfLines={1} adjustsFontSizeToFit>
                  {line2}
                </Text>
              </View>
            </View>
            <View style={styles.marketArrow}>
              <GoldArrowBall size={wp(36)} />
            </View>
          </ImageBackground>
        </PulsePressable>
      )}
    </View>
  );
}

/* ─────────────────────────── Рассрочка на тур ───────────────────────────── */

export function InstallmentBanner({
  title,
  text,
  badge,
  cta,
  onPress,
}: {
  title: string;
  text: string;
  badge: string;
  cta: string;
  onPress: () => void;
}) {
  return (
    <PulsePressable
      onPress={onPress}
      ringRadius={wp(24)}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${text} ${badge}. ${cta}`}
      style={styles.installShadow}>
      <ImageBackground
        source={require('../../../../assets/home/install_bg.jpg')}
        style={styles.installCard}
        imageStyle={{ borderRadius: wp(24) }}
        resizeMode="cover">
        <View style={styles.installTop}>
          <CalendarPercent3D size={wp(58)} />
          <View style={styles.installCopy}>
            <Text style={styles.installTitle} numberOfLines={1} adjustsFontSizeToFit>
              {title}
            </Text>
            <Text style={styles.installText} numberOfLines={2}>
              {text} <Text style={styles.installBadgeInline}>{` ${badge} `}</Text>
            </Text>
          </View>
        </View>
        <View style={styles.installButton}>
          <CalendarPercentGlyph size={wp(26)} />
          <Text style={styles.installCta} numberOfLines={1} adjustsFontSizeToFit>
            {cta}
          </Text>
          <ChevronRight size={wp(20)} color="#0B2A6B" strokeWidth={2.6} />
        </View>
      </ImageBackground>
    </PulsePressable>
  );
}

/* ───────────────────────────── Quick action ─────────────────────────────── */

export function QuickActionCard({
  icon,
  title,
  subtitle,
  tint,
  onPress,
  style,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  tint: 'blue' | 'violet';
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const colors =
    tint === 'blue' ? (['#FFFFFF', '#EEF5FF'] as const) : (['#FFFFFF', '#F3EDFF'] as const);
  return (
    <View style={[styles.cell, style]}>
      <PulsePressable
        onPress={onPress}
        ringRadius={wp(20)}
        accessibilityRole="button"
        accessibilityLabel={`${title}. ${subtitle}`}
        style={[styles.quickShadow, tint === 'violet' && styles.quickShadowViolet]}>
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.quick}>
          <View style={styles.quickIcon}>{icon}</View>
          <View style={styles.quickSep} />
          <View style={styles.quickText}>
            <Text
              style={styles.quickTitle}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}>
              {title}
            </Text>
            <Text style={styles.quickSub} numberOfLines={4}>
              {subtitle}
            </Text>
          </View>
          <ChevronRight size={wp(16)} color="#1E293B" strokeWidth={2.4} />
        </LinearGradient>
      </PulsePressable>
    </View>
  );
}

/* ─────────────────────── ХОЧУ УЗНАТЬ СТОИМОСТЬ ТУРА ─────────────────────── */

export function TourPriceButton({
  line1,
  line2,
  onPress,
}: {
  line1: string;
  line2: string;
  onPress: () => void;
}) {
  const breathe = useBreathe(true, 3600);
  return (
    <PulsePressable
      onPress={onPress}
      breathe={breathe}
      ringRadius={wp(24)}
      accessibilityRole="button"
      accessibilityLabel={`${line1} ${line2}`}
      style={styles.tourShadow}>
      <LinearGradient
        colors={['#2F6BFF', '#2A3FE6', '#3720C9']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.tour}>
        <View style={styles.tourGloss} pointerEvents="none" />
        <View style={styles.tourText}>
          <Text style={styles.tourLine1} numberOfLines={1} adjustsFontSizeToFit>
            {line1}
          </Text>
          <Text style={styles.tourLine2} numberOfLines={1} adjustsFontSizeToFit>
            {line2}
          </Text>
        </View>
        <ChevronRight size={wp(30)} color="#FFFFFF" strokeWidth={3} />
      </LinearGradient>
    </PulsePressable>
  );
}

/* ──────────────────── Ваша реклама в приложении! ───────────────────────── */

/** Advertisers' slot from the first task, as a full-width row: bullhorn,
 *  "Реклама" tag, "Ваша реклама" + the pink "в приложении!" marker. */
export function AdvertiseRow({
  tag,
  line1,
  line2,
  onPress,
}: {
  tag: string;
  line1: string;
  line2: string;
  onPress: () => void;
}) {
  return (
    <PulsePressable
      onPress={onPress}
      ringRadius={wp(20)}
      accessibilityRole="button"
      accessibilityLabel={`${line1} ${line2}`}
      style={styles.adRow}>
      <Megaphone3D size={wp(46)} />
      <View style={styles.adRowText}>
        <View style={styles.adRowTag}>
          <Text style={styles.adRowTagText}>{tag}</Text>
        </View>
        {/* "в приложении!" on a rounded pink pill (Alex, 11.11), not a flat marker */}
        <View style={styles.adRowLineRow}>
          <Text style={styles.adRowLine} numberOfLines={1}>
            {line1}
          </Text>
          <View style={styles.adRowPill}>
            <Text style={styles.adRowPillText} numberOfLines={1}>
              {line2}
            </Text>
          </View>
        </View>
      </View>
      <ChevronRight size={wp(18)} color="#94A3B8" strokeWidth={2.4} />
    </PulsePressable>
  );
}

const styles = StyleSheet.create({
  /* advertise row */
  adRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(10),
    paddingHorizontal: wp(14),
    paddingVertical: hp(12),
    borderRadius: wp(20),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6EEFB',
    shadowColor: '#2563EB',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  adRowText: { flex: 1, alignItems: 'flex-start' },
  adRowTag: {
    paddingHorizontal: wp(8),
    paddingVertical: 1,
    borderRadius: wp(8),
    backgroundColor: '#FFD43B',
    marginBottom: hp(3),
  },
  adRowTagText: { fontSize: fontSize(11), fontWeight: '800', color: '#3A2400' },
  adRowLine: { fontSize: fontSize(15), fontWeight: '800', color: '#0B2A6B' },
  adRowLineRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: wp(6) },
  adRowPill: {
    paddingHorizontal: wp(12),
    paddingVertical: hp(3),
    borderRadius: 999,
    backgroundColor: '#E6177A',
  },
  adRowPillText: { fontSize: fontSize(14), fontWeight: '800', color: '#FFFFFF' },

  /* balance */
  balanceShadow: {
    width: '100%',
    borderRadius: 999,
    shadowColor: '#0B5FD6',
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  balanceText: { position: 'absolute', top: 0, justifyContent: 'center' },
  balanceLabel: {
    fontSize: fontSize(13),
    fontWeight: '600',
    color: '#FFFFFF',
    textShadowColor: 'rgba(8, 40, 110, 0.45)',
    textShadowRadius: 6,
  },
  balanceRow: { flexDirection: 'row', alignItems: 'flex-end' },
  balanceAmount: {
    fontSize: fontSize(30),
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(8, 40, 110, 0.45)',
    textShadowRadius: 8,
  },
  balanceUnit: { fontSize: fontSize(18), fontWeight: '800', letterSpacing: 0 },
  balanceDivider: {
    position: 'absolute',
    width: 1.5,
    borderRadius: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },

  cell: { flex: 1 },

  /* tile */
  tile: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: hp(5),
    minHeight: hp(96),
    paddingHorizontal: wp(6),
    paddingTop: hp(10),
    paddingBottom: hp(9),
    borderRadius: wp(20),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EEFF',
    shadowColor: '#2563EB',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  tileMuted: { backgroundColor: '#F6F9FE' },
  tileIcon: { height: wp(34), alignItems: 'center', justifyContent: 'center' },
  tileText: { alignSelf: 'stretch', alignItems: 'center' },
  tileTitle: {
    fontSize: fontSize(13),
    lineHeight: fontSize(16),
    fontWeight: '800',
    color: '#0B2A6B',
    textAlign: 'center',
  },
  tileTitleMuted: { color: '#4A6290' },
  tileSub: {
    marginTop: hp(1),
    textAlign: 'center',
    fontSize: fontSize(11),
    lineHeight: fontSize(13.5),
    fontWeight: '700',
    color: '#1673E6',
  },
  tileSubGrey: { color: '#475569', fontWeight: '600' },

  /* market */
  marketShadow: {
    width: '100%',
    borderRadius: wp(22),
    shadowColor: '#A01FC0',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  marketCard: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: wp(10) },
  marketBag: { marginRight: wp(6) },
  marketText: { flex: 1, alignItems: 'flex-start', paddingRight: wp(52) },
  marketTitle: {
    fontSize: fontSize(26),
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.3,
    textShadowColor: 'rgba(70, 0, 90, 0.45)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  marketTitleGold: { color: '#FFE14D' },
  marketPill: {
    marginTop: hp(4),
    paddingHorizontal: wp(10),
    paddingVertical: hp(3),
    borderRadius: wp(12),
    backgroundColor: 'rgba(70, 10, 120, 0.42)',
  },
  marketPillText: {
    fontSize: fontSize(12),
    lineHeight: fontSize(16),
    fontWeight: '700',
    color: '#FFFFFF',
  },
  marketArrow: { position: 'absolute', right: wp(12) },

  /* installment */
  installShadow: {
    borderRadius: wp(24),
    shadowColor: '#1D6FE0',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  installCard: {
    paddingHorizontal: wp(14),
    paddingTop: hp(14),
    paddingBottom: hp(14),
    borderRadius: wp(24),
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    overflow: 'hidden',
  },
  installTop: { flexDirection: 'row', alignItems: 'center', gap: wp(10), paddingRight: '16%' },
  installCopy: { flex: 1 },
  installTitle: {
    fontSize: fontSize(21),
    fontWeight: '900',
    color: '#0B2A6B',
    letterSpacing: -0.3,
  },
  installText: {
    marginTop: hp(2),
    fontSize: fontSize(13.5),
    lineHeight: fontSize(20),
    fontWeight: '600',
    color: '#123A7A',
  },
  installBadgeInline: {
    fontWeight: '800',
    color: '#FFFFFF',
    backgroundColor: '#1673E6',
  },
  installButton: {
    marginTop: hp(12),
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(8),
    maxWidth: '88%',
    paddingLeft: wp(12),
    paddingRight: wp(10),
    paddingVertical: hp(10),
    borderRadius: wp(18),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D6E6FF',
    shadowColor: '#1D6FE0',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  installCta: { flexShrink: 1, fontSize: fontSize(15), fontWeight: '800', color: '#0B2A6B' },

  /* quick action */
  quickShadow: {
    flexGrow: 1,
    borderRadius: wp(20),
    shadowColor: '#2563EB',
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  quickShadowViolet: { shadowColor: '#7C3AED' },
  quick: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: hp(84),
    paddingLeft: wp(8),
    paddingRight: wp(4),
    paddingVertical: hp(10),
    borderRadius: wp(20),
    borderWidth: 1,
    borderColor: '#E6EEFB',
  },
  quickIcon: { alignItems: 'center', justifyContent: 'center' },
  quickSep: {
    width: 1,
    alignSelf: 'stretch',
    marginHorizontal: wp(5),
    marginVertical: hp(6),
    backgroundColor: '#D9E3F2',
  },
  quickText: { flex: 1 },
  quickTitle: { fontSize: fontSize(13), fontWeight: '800', color: '#0F172A', letterSpacing: -0.2 },
  quickSub: {
    marginTop: hp(2),
    fontSize: fontSize(10),
    lineHeight: fontSize(13.5),
    fontWeight: '500',
    color: '#475569',
  },

  /* tour price */
  tourShadow: {
    borderRadius: wp(24),
    shadowColor: '#2A3FE6',
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  tour: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: wp(18),
    paddingRight: wp(14),
    paddingVertical: hp(14),
    borderRadius: wp(24),
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    overflow: 'hidden',
  },
  tourGloss: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },
  tourText: { flex: 1, alignItems: 'center' },
  tourLine1: {
    fontSize: fontSize(24),
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(10, 20, 90, 0.45)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  tourLine2: {
    fontSize: fontSize(28),
    fontWeight: '900',
    color: '#FFD60A',
    letterSpacing: 0.3,
    textShadowColor: 'rgba(10, 20, 90, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
});
