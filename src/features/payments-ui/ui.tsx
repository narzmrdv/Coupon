import React from 'react';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { ChevronRight } from 'lucide-react-native';
import { PulsePressable } from '@/shared/ui/PressPulse';
import { AirplaneBackground } from '@/shared/ui/AirplaneBackground';
import { useTabBarSpace } from '@/shared/ui/TabBar/FloatingTab';
import { UI_BOLD, UI_HEAVY, UI_SEMI } from '@/shared/ui/fonts';
import { wp, hp, fontSize } from '@/shared/lib/responsive';

/**
 * Shared look of the payment screens from David's mockups (07.11): a light
 * sky with sea waves at the bottom, a photo hero with the title on a blue
 * fade, glossy blue primary buttons and white secondary ones.
 */

/** Light sky and two soft waves along the bottom edge. Put first in the screen. */
/** pay_waves.png: the mockup's waves (284 px) + the sea below them (220 px). */
const WAVES_AR = 1182 / 504;
const WAVES_SEA_DP = (220 / 1182) * 390; // the sea part at 390 dp width
const SEA = '#2DB6F8';

/** The app's own light blue - the plane button's colour (David 13.11: «мне
 *  нужен светло-голубой... как телеграм, а не как фейсбук... кнопки просто
 *  под его цвет... именно этот цвет везде кнопок, и текст»). */
export const BRAND_BLUE = '#0EA5E9';
export const LOGO_BLUE = BRAND_BLUE;

export function SkyBackground({ waves = true }: { waves?: boolean } = {}) {
  const { width: winW } = useWindowDimensions();
  const seaH = Math.round(useTabBarSpace() * 0.7);
  // David 12.11 (night): «вот так всё же ярче... низ голубее» - the sky and
  // the blue waves of his payments mockup (payments_0711), colours measured
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#B8DCFC', '#CDEDFE', '#E2F4FE', '#E9F4FD']}
        locations={[0, 0.2, 0.5, 0.8]}
        style={StyleSheet.absoluteFill}
      />
      {/* the waves stand just above the floating tab bar, as on the mockup;
          under them the sea goes on, a deeper blue to the bottom edge */}
      {waves ? (
        // the waves and the sea under them (one picture, no seam), standing
        // above the floating tab bar as on the mockup
        <Image
          source={require('../../../assets/mockup/pay_waves.png')}
          // explicit size: on Android a local image without both sides set
          // takes its height from the file (504 dp) and comes out blown up
          style={[
            styles.waves,
            { width: winW, height: winW / WAVES_AR, bottom: Math.min(0, seaH - WAVES_SEA_DP) },
          ]}
          resizeMode="stretch"
        />
      ) : null}
      {/* David 12.11: «самолётики должны летать везде» */}
      <AirplaneBackground />
    </View>
  );
}

/**
 * Excursions / bonus shop backdrop: Alex's picture (12.11) - sky, turquoise
 * sea and a sandy beach. It is pinned to the bottom of the screen so the beach
 * is always in view; on a taller screen the sky simply continues upwards.
 */
export const BEACH_SKY = '#26A0FD';
export function BeachBackground() {
  const { width: winW } = useWindowDimensions();
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: BEACH_SKY }]} pointerEvents="none">
      <Image
        source={require('../../../assets/mockup/shop_bg.jpg')}
        style={[styles.beach, { width: winW, height: (winW * 1850) / 850 }]}
        resizeMode="cover"
      />
      {/* planes fly here too (David 12.11); a deeper blue, or the pale sky
          of the picture swallows them */}
      <AirplaneBackground color="#1A6FC0" />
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
      {/* icon and label in the middle (mockup); the app's light blue with a
          soft gloss (David 13.11: light blue, as the plane button) */}
      <LinearGradient
        colors={['#30B8F0', BRAND_BLUE, '#0B9ADB']}
        locations={[0, 0.55, 1]}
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
            <View style={styles.chevron} pointerEvents="none">
              <ChevronRight size={wp(19)} color="#FFFFFF" strokeWidth={2.6} />
            </View>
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
      <View style={styles.chevron} pointerEvents="none">
        <ChevronRight size={wp(19)} color={LOGO_BLUE} strokeWidth={2.4} />
      </View>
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
  waves: { position: 'absolute', left: 0 },
  beach: { position: 'absolute', left: 0, bottom: 0 },
  artTitle: {
    fontFamily: UI_HEAVY,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 30, 90, 0.35)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  artText: { fontFamily: UI_SEMI, color: '#FFFFFF' },
  artMark: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFD60A',
    transform: [{ rotate: '-4deg' }],
  },
  artMarkText: { fontFamily: UI_HEAVY, color: '#0B1E5B' },
  artChip: { position: 'absolute', fontFamily: UI_BOLD, color: '#FFFFFF' },
  chipRow: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(6),
    backgroundColor: 'rgba(4, 52, 140, 0.38)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  chipSlot: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(6),
  },
  chipTextBox: { flexShrink: 1 },
  chipDivider: {
    width: 1.5,
    alignSelf: 'stretch',
    marginVertical: '18%',
    marginHorizontal: wp(4),
    borderRadius: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  artChipText: {
    fontFamily: UI_BOLD,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 40, 110, 0.55)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  artShopTitle: { fontFamily: UI_HEAVY, color: '#0B2A8C' },
  artShopText: { fontFamily: UI_SEMI, color: '#0B2A8C' },

  heroShadow: {
    borderRadius: wp(24),
    shadowColor: '#0B55C8',
    shadowOpacity: 0.25,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  hero: { minHeight: hp(170), borderRadius: wp(24), overflow: 'hidden', justifyContent: 'center' },
  // both sides set: a local image without them takes the file's own size on Android
  heroImage: { width: '100%', height: '100%', borderRadius: wp(24) },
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
  heroMarkText: { fontSize: fontSize(24), fontWeight: '900', color: '#1E293B' },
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
    borderRadius: wp(23),
    shadowColor: BRAND_BLUE,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  // icon + label centred, room on both sides for the chevron (symmetric)
  primary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(10),
    // David 17.11: the payment screens read as zoomed in next to Home; the
    // buttons stay the same, a step smaller and lighter
    minHeight: wp(46),
    paddingHorizontal: wp(44),
    borderRadius: wp(23),
    overflow: 'hidden',
  },
  chevron: {
    position: 'absolute',
    right: wp(18),
    top: 0,
    bottom: 0,
    justifyContent: 'center',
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
    fontSize: fontSize(17),
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dim: { opacity: 0.55 },
  btnIcon: { alignItems: 'center', justifyContent: 'center' },
  secondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(10),
    minHeight: wp(43),
    paddingHorizontal: wp(44),
    borderRadius: wp(22),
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
    fontSize: fontSize(15),
    fontWeight: '700',
    color: BRAND_BLUE, // David 13.11: the buttons' blue, text too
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
  sectionText: { fontSize: fontSize(16), fontWeight: '800', color: '#1E293B' },
});

/* ───────────── Heroes cut from David's mockups (Alex, 10.11) ───────────── */

export const HERO_ART = {
  tour: { src: require('../../../assets/mockup/tour_hero.png'), ar: 1164 / 652 },
  installment: { src: require('../../../assets/mockup/install_hero_v2_clean.png'), ar: 1400 / 670 },
  // Alex 12.11: white gift box, blue ribbon (scripts/mockup-art/shop_hero_v3.py)
  shop: { src: require('../../../assets/mockup/shop_hero_v3.png'), ar: 1400 / 342 },
} as const;

function YellowSwash({ w, h }: { w: number; h: number }) {
  return (
    <Svg width={w} height={h} viewBox="0 0 100 10" preserveAspectRatio="none">
      <Path d="M2 7 Q 50 1 98 5 Q 50 4 2 9 Z" fill="#FFD60A" />
    </Svg>
  );
}

/** "Оплатить / полностью" hero of the tour payment screen. */
export function TourHeroArt({
  title,
  highlight,
  text,
}: {
  title: string;
  highlight?: string;
  text: string;
}) {
  const [w, setW] = React.useState(0);
  const h = w / HERO_ART.tour.ar;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {w > 0 && (
        <ImageBackground
          source={HERO_ART.tour.src}
          style={{ width: w, height: h }}
          resizeMode="stretch">
          <View style={{ position: 'absolute', left: 0.072 * w, top: 0.425 * h, width: 0.52 * w }}>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[styles.artTitle, { fontSize: 0.11 * h, lineHeight: 0.13 * h }]}>
              {title}
            </Text>
            {highlight ? (
              <>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={[
                    styles.artTitle,
                    { color: '#FFD60A', fontSize: 0.11 * h, lineHeight: 0.13 * h },
                  ]}>
                  {highlight}
                </Text>
                <YellowSwash w={0.44 * w} h={0.035 * h} />
              </>
            ) : null}
            <Text
              numberOfLines={3}
              style={[
                styles.artText,
                { marginTop: 0.035 * h, fontSize: 0.05 * h, lineHeight: 0.072 * h },
              ]}>
              {text}
            </Text>
          </View>
        </ImageBackground>
      )}
    </View>
  );
}

/** "Планируйте свой отдых / в рассрочку" hero with the three promises. */
export function InstallmentHeroArt({
  title,
  highlight,
  chips,
}: {
  title: string;
  highlight: string;
  chips: [string, string, string];
}) {
  const [w, setW] = React.useState(0);
  const h = w / HERO_ART.installment.ar;
  // two title lines, broken before the last word, as drawn
  const words = title.split(' ');
  const last = words.length > 1 ? words.pop()! : '';
  const lines = last ? [words.join(' '), last] : [title];
  if (lines.length === 2 && lines[0].split(' ').length > 1) {
    // "Планируйте свой отдых" → "Планируйте" / "свой отдых"
    const ws = title.split(' ');
    lines[0] = ws[0];
    lines[1] = ws.slice(1).join(' ');
  }
  // At phone width the art's own icon row left ~40 pt per caption, so its
  // icons are cut out (cut2.py) and laid out here: icon, caption on two lines,
  // the same gap on both sides of every divider (Alex, 11.11).
  const twoLines = (c: string): [string, string] => {
    const ws = c.split(' ');
    if (ws.length < 2) return [c, ''];
    const cut = /\d+%/.test(c) ? ws.length - 2 : 1;
    return [ws.slice(0, cut).join(' '), ws.slice(cut).join(' ')];
  };
  const ICONS = [INSTALL_ICONS.cal, INSTALL_ICONS.pct, INSTALL_ICONS.bolt];
  const iconSize = 0.16 * h;
  // fit the longest caption line into its slot (no ellipsis on any phone)
  const rowW = w * 0.93 - wp(12) - 2 * (1.5 + wp(8));
  const textW = rowW / 3 - iconSize - wp(6) - wp(4);
  const longest = Math.max(...chips.flatMap((c) => twoLines(c)).map((l) => l.length), 1);
  const fs = Math.min(0.068 * h, 12.5, textW / (longest * 0.7));
  // title: as big as the space left of the plane allows
  const titleMax = Math.max(...[...lines, highlight].map((l) => l.length), 1);
  const tfs = Math.min(0.118 * h, (0.46 * w) / (titleMax * 0.62));
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {w > 0 && (
        <ImageBackground
          source={HERO_ART.installment.src}
          style={{ width: w, height: h }}
          resizeMode="stretch">
          <View style={{ position: 'absolute', left: 0.06 * w, top: 0.26 * h, width: 0.52 * w }}>
            {lines.map((l) => (
              <Text
                key={l}
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.artTitle, { fontSize: tfs, lineHeight: tfs * 1.18 }]}>
                {l}
              </Text>
            ))}
            <View
              style={[
                styles.artMark,
                { marginTop: 0.025 * h, paddingHorizontal: 0.025 * w, borderRadius: 0.03 * h },
              ]}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.artMarkText, { fontSize: tfs * 0.92, lineHeight: tfs * 1.3 }]}>
                {highlight}
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.chipRow,
              {
                left: 0.035 * w,
                right: 0.035 * w,
                top: 0.735 * h,
                height: 0.2 * h,
                borderRadius: 0.1 * h,
              },
            ]}>
            {chips.map((c, i) => {
              const [l1, l2] = twoLines(c);
              return (
                <React.Fragment key={c}>
                  {i > 0 && <View style={styles.chipDivider} />}
                  <View style={styles.chipSlot}>
                    <Image source={ICONS[i]} style={{ width: iconSize, height: iconSize }} />
                    <View style={styles.chipTextBox}>
                      {[l1, l2].filter(Boolean).map((t) => (
                        <Text
                          key={t}
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          minimumFontScale={0.75}
                          style={[styles.artChipText, { fontSize: fs, lineHeight: fs * 1.2 }]}>
                          {t}
                        </Text>
                      ))}
                    </View>
                  </View>
                </React.Fragment>
              );
            })}
          </View>
        </ImageBackground>
      )}
    </View>
  );
}

const INSTALL_ICONS = {
  cal: require('../../../assets/mockup/install_icon_cal.png'),
  pct: require('../../../assets/mockup/install_icon_pct.png'),
  bolt: require('../../../assets/mockup/install_icon_bolt.png'),
};

/** "Применить бонусы TWA / Выберите награду по душе" hero of the bonus shop. */
export function ShopHeroArt({ title, subtitle }: { title: string; subtitle: string }) {
  const [w, setW] = React.useState(0);
  const h = w / HERO_ART.shop.ar;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {w > 0 && (
        <ImageBackground
          source={HERO_ART.shop.src}
          style={{ width: w, height: h }}
          resizeMode="stretch">
          <View
            style={{
              position: 'absolute',
              left: 0.35 * w,
              right: 0.1 * w,
              top: 0.22 * h,
              alignItems: 'center',
            }}>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[styles.artShopTitle, { fontSize: 0.15 * h, lineHeight: 0.2 * h }]}>
              {title}
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[styles.artShopText, { fontSize: 0.1 * h, lineHeight: 0.15 * h }]}>
              {subtitle} ♡
            </Text>
          </View>
        </ImageBackground>
      )}
    </View>
  );
}

/** The travel illustration of the empty "Оплата" screen, cut from the mockup. */
export const PAY_EMPTY_ART = {
  // David 13.11: from right under the buttons, soft edges so it melts in
  src: require('../../../assets/mockup/pay_empty_art_v2.png'),
  ar: 1182 / 748,
};

/** The mockup's blue waves on their own, for a screen that places them
 *  itself (right under its content, down to the bottom edge). */
export function PayWaves({ style }: { style?: StyleProp<ViewStyle> }) {
  const { width: winW } = useWindowDimensions();
  return (
    // the waves at their own size, then the sea in the same deep blue the
    // picture ends with, down to the bottom edge (David 13.11 «волны больше»)
    <View style={[{ flexGrow: 1 }, style]} pointerEvents="none">
      <Image
        source={require('../../../assets/mockup/pay_waves.png')}
        style={{ width: winW, height: (winW / WAVES_AR) * 1.5 }} // half again as tall
        resizeMode="stretch"
      />
      <View style={{ flexGrow: 1, backgroundColor: SEA, marginTop: -1 }} />
      {/* David 13.11: «чтобы самолётики и внизу летали» - the waves cover the
          page's planes, so they fly over the waves too, white on the blue */}
      <AirplaneBackground color="#FFFFFF" strength={2.8} />
    </View>
  );
}
