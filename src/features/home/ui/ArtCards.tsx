import React, { useState } from 'react';
import {
  ImageBackground,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { PulsePressable, useBreathe } from '@/shared/ui/PressPulse';
import { HOME_BOLD, HOME_HEAVY, HOME_MED, UI_BOLD, UI_HEAVY, UI_SEMI } from '@/shared/ui/fonts';

/**
 * Home cards cut straight from David's mockups (Alex, 10.11: "в точности так,
 * как он прислал"). The art in assets/mockup is the mockup itself with its
 * words painted out (scripts/mockup-art/cut.py); the words are drawn here as
 * real text at the mockup's own place and size, so they translate. Every size
 * below is a fraction of the card's height, measured on the mockup.
 */

export const ART = {
  balance: { src: require('../../../../assets/mockup/balance.png'), ar: 1644 / 354, r: 0.37 },
  // Alex 12.11: the pill alone with its own soft shadow, drawn past the
  // card's box (bleed) so it fades out instead of ending in a square
  // (scripts/mockup-art/tile_shadow.py)
  tileAd: {
    src: require('../../../../assets/mockup/tile_ad_s.png'),
    ar: 556 / 276,
    r: 0.42,
    inset: 0.045,
    bleed: { x: 44 / 556, y: 44 / 276 },
  },
  tileBuy: {
    src: require('../../../../assets/mockup/tile_buy_s.png'),
    ar: 538 / 276,
    r: 0.42,
    inset: 0.045,
    bleed: { x: 44 / 538, y: 44 / 276 },
  },
  tileShop: {
    src: require('../../../../assets/mockup/tile_shop_s.png'),
    ar: 552 / 276,
    r: 0.42,
    inset: 0.045,
    bleed: { x: 44 / 552, y: 44 / 276 },
  },
  market: { src: require('../../../../assets/mockup/market_v2.png'), ar: 1400 / 348, r: 0.17 },
  installment: {
    src: require('../../../../assets/mockup/installment.png'),
    ar: 1225 / 387,
    r: 0.134,
  },
  quickFb: {
    src: require('../../../../assets/mockup/quick_fb.png'),
    ar: 584 / 188,
    r: 0.2,
    inset: 0.035,
  },
  quickTops: {
    src: require('../../../../assets/mockup/quick_tops.png'),
    ar: 574 / 188,
    r: 0.2,
    inset: 0.035,
  },
  esim: { src: require('../../../../assets/mockup/esim.png'), ar: 2022 / 415, r: 0.48 },
  tourRu: { src: require('../../../../assets/mockup/tour_button_ru.png'), ar: 1157 / 167, r: 0.24 },
  tour: { src: require('../../../../assets/mockup/tour_button.png'), ar: 1157 / 167, r: 0.24 },
} as const;

/** r: corner radius and inset: glow margin around the card, both × height. */
type Art = {
  src: ImageSourcePropType;
  ar: number;
  r: number;
  inset?: number;
  /** Margin of the picture outside the card's box, × width / × height. */
  bleed?: { x: number; y: number };
};

/** A line of text: size is a fraction of the card's height. */
export type ArtLine = {
  text: string;
  size: number;
  color: string;
  font?: string;
  /** Line height as a fraction of the card's height (default 1.18 × size). */
  lh?: number;
  style?: StyleProp<TextStyle>;
};

/** Text block placed by fractions of the card: left/top/right of the box. */
export type ArtBox = {
  left: number;
  top: number;
  right: number;
  bottom?: number;
  center?: boolean;
};

function useSize(): [number, (e: LayoutChangeEvent) => void] {
  const [w, setW] = useState(0);
  return [w, (e) => setW(e.nativeEvent.layout.width)];
}

function Lines({ lines, h }: { lines: ArtLine[]; h: number }) {
  return (
    <>
      {lines.map((l, i) => (
        <Text
          key={i}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.6}
          style={[
            {
              fontFamily: l.font ?? UI_BOLD,
              fontSize: l.size * h,
              lineHeight: (l.lh ?? l.size * 1.18) * h,
              color: l.color,
              includeFontPadding: false,
            },
            l.style,
          ]}>
          {l.text}
        </Text>
      ))}
    </>
  );
}

/** Mockup art with live text on top; pressable when onPress is given. */
export function ArtCard({
  art,
  box,
  lines,
  onPress,
  children,
  style,
  accessibilityLabel,
  dim,
  breathe,
}: {
  art: Art;
  box?: ArtBox;
  lines?: ArtLine[];
  onPress?: () => void;
  children?: (size: { w: number; h: number }) => React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  dim?: boolean;
  breathe?: boolean;
}) {
  const [w, onLayout] = useSize();
  const h = w / art.ar;
  const breath = useBreathe(!!breathe, 3600);
  const body =
    w > 0 ? (
      <ImageBackground
        source={art.src}
        style={{ width: w, height: h, opacity: dim ? 0.75 : 1 }}
        imageStyle={
          art.bleed
            ? {
                left: -art.bleed.x * w,
                top: -art.bleed.y * h,
                width: w * (1 + 2 * art.bleed.x),
                height: h * (1 + 2 * art.bleed.y),
              }
            : undefined
        }
        resizeMode="stretch">
        {box && lines ? (
          <View
            pointerEvents="none"
            style={[
              styles.box,
              {
                left: box.left * w,
                right: (1 - box.right) * w,
                top: box.top * h,
                bottom: box.bottom !== undefined ? (1 - box.bottom) * h : undefined,
                alignItems: box.center ? 'center' : 'flex-start',
                justifyContent: box.bottom !== undefined ? 'center' : 'flex-start',
              },
            ]}>
            <Lines lines={lines} h={h} />
          </View>
        ) : null}
        {children?.({ w, h })}
      </ImageBackground>
    ) : null;
  const label = accessibilityLabel ?? lines?.map((l) => l.text).join(' ');
  return (
    <View style={style} onLayout={onLayout}>
      {onPress ? (
        <PulsePressable
          onPress={onPress}
          // the ring follows the card's own corners and only just grows out
          // (Alex, 11.11: a rounder ring than the TWA Market card looked off)
          ringRadius={art.r * h}
          ringGrow={w > 0 ? 1 + 16 / w : 1.04}
          breathe={breathe ? breath : undefined}
          accessibilityRole="button"
          accessibilityLabel={label}
          style={{ height: h || undefined }}>
          {body}
        </PulsePressable>
      ) : (
        <View accessibilityLabel={label} style={{ height: h || undefined }}>
          {body}
        </View>
      )}
    </View>
  );
}

const NAVY = '#0B2A8C';
const BLUE = '#1673E6';

/* ───────────────────────────── Balance ──────────────────────────────────── */

export function BalanceArt({
  label,
  amount,
  unit,
}: {
  label: string;
  amount: string;
  unit: string;
}) {
  return (
    <ArtCard
      art={ART.balance}
      accessibilityLabel={`${label}: ${amount} ${unit}`}
      box={{ left: 0.249, top: 0.17, right: 0.535 }}
      lines={[{ text: label, size: 0.125, color: '#FFFFFF', font: UI_SEMI, lh: 0.17 }]}>
      {({ w, h }) => (
        <>
          {/* "TWA" sits on the number's baseline, smaller, as in the mockup */}
          <BalanceUnit amount={amount} unit={unit} w={w} h={h} />
          <View
            style={[
              styles.divider,
              { left: 0.544 * w, top: 0.2 * h, height: 0.56 * h, width: Math.max(1.5, 0.0025 * w) },
            ]}
          />
        </>
      )}
    </ArtCard>
  );
}

function BalanceUnit({
  amount,
  unit,
  w,
  h,
}: {
  amount: string;
  unit: string;
  w: number;
  h: number;
}) {
  // "1,83" big, "TWA" smaller on the same baseline, as in the mockup
  return (
    <View
      pointerEvents="none"
      style={[styles.box, { left: 0.249 * w, right: 0.465 * w, top: 0.36 * h, height: 0.42 * h }]}>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.5}
        style={[
          styles.balanceShadow,
          { fontFamily: UI_HEAVY, fontSize: 0.34 * h, color: '#FFFFFF' },
        ]}>
        {amount}
        <Text style={{ fontSize: 0.22 * h }}> {unit}</Text>
      </Text>
    </View>
  );
}

/* ────────────────────────────── Tiles ───────────────────────────────────── */

export type TileKind = 'ad' | 'buy' | 'shop';

const TILE_ART = { ad: ART.tileAd, buy: ART.tileBuy, shop: ART.tileShop };
const TILE_BOX: Record<TileKind, ArtBox> = {
  ad: { left: 0.415, top: 0.18, right: 0.86, bottom: 0.84 },
  buy: { left: 0.47, top: 0.18, right: 0.9, bottom: 0.84 },
  shop: { left: 0.385, top: 0.18, right: 0.92, bottom: 0.84 },
};

/** One of the three tiles under the balance; `title` may hold a line break. */
export function ArtTile({
  kind,
  title,
  sub,
  subTone = 'blue',
  onPress,
  dim,
  accessibilityLabel,
}: {
  kind: TileKind;
  title: string;
  sub?: string;
  subTone?: 'blue' | 'navy';
  onPress?: () => void;
  dim?: boolean;
  accessibilityLabel?: string;
}) {
  const art = TILE_ART[kind];
  const big = kind !== 'ad';
  const titleLines = title.split('\n');
  const lines: ArtLine[] = [
    ...titleLines.map((t) => ({
      text: t,
      // sizes matched to the word widths of David's mockup in Roboto (12.11)
      size: big ? 0.214 : 0.165,
      lh: big ? 0.236 : 0.182,
      color: NAVY,
      font: HOME_HEAVY, // David 12.11: the mockup's narrow lettering
    })),
    ...(sub
      ? [
          {
            text: sub,
            // a longer caption (EN «Purchases and bonuses») shrinks to stay whole
            size: subTone === 'blue' ? 0.162 : 0.105 * Math.min(1, 17 / sub.length),
            lh: subTone === 'blue' ? 0.188 : 0.14,
            color: subTone === 'blue' ? BLUE : NAVY,
            font: subTone === 'blue' ? HOME_BOLD : HOME_MED,
          },
        ]
      : []),
  ];
  return (
    <ArtCard
      art={art}
      style={{ flex: art.ar }}
      box={TILE_BOX[kind]}
      lines={lines}
      onPress={onPress}
      dim={dim}
      accessibilityLabel={accessibilityLabel}
    />
  );
}

/* ───────────────────────────── TWA Market ───────────────────────────────── */

export function MarketArt({
  line1,
  line2,
  onPress,
}: {
  line1: string;
  line2: string;
  onPress: () => void;
}) {
  // Alex's art (11.11) carries "TWA Market" and its swoosh; one short line
  // under the swoosh says what is inside.
  return (
    <ArtCard
      art={ART.market}
      onPress={onPress}
      accessibilityLabel={`TWA Market. ${line1}. ${line2}`}>
      {({ w, h }) => (
        <View
          pointerEvents="none"
          style={[
            styles.marketPill,
            {
              left: 0.235 * w,
              top: 0.69 * h,
              maxWidth: 0.4 * w,
              paddingHorizontal: 0.018 * w,
              paddingVertical: 0.025 * h,
              borderRadius: 0.12 * h,
            },
          ]}>
          <Lines
            h={h}
            lines={[{ text: line1, size: 0.125, lh: 0.15, color: '#FFFFFF', font: UI_BOLD }]}
          />
        </View>
      )}
    </ArtCard>
  );
}

/* ─────────────────────────── Рассрочка на тур ───────────────────────────── */

export function InstallmentArt({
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
    <ArtCard
      art={ART.installment}
      onPress={onPress}
      accessibilityLabel={`${title}. ${text} ${badge}. ${cta}`}>
      {({ w, h }) => {
        // "Оплатите путешествие частями" breaks before the last word, as drawn
        const words = text.split(' ');
        const second = words.length > 1 ? words.pop()! : '';
        const first = words.join(' ');
        return (
          <>
            <View
              pointerEvents="none"
              style={[styles.box, { left: 0.2 * w, right: 0.33 * w, top: 0.105 * h }]}>
              <Lines
                h={h}
                lines={[{ text: title, size: 0.135, lh: 0.17, color: NAVY, font: UI_HEAVY }]}
              />
            </View>
            <View
              pointerEvents="none"
              style={[styles.box, { left: 0.215 * w, right: 0.38 * w, top: 0.29 * h }]}>
              <Lines
                h={h}
                lines={[{ text: first, size: 0.098, lh: 0.13, color: NAVY, font: UI_SEMI }]}
              />
              <View style={styles.row}>
                <Text
                  style={{
                    fontFamily: UI_SEMI,
                    fontSize: 0.098 * h,
                    lineHeight: 0.13 * h,
                    color: NAVY,
                  }}>
                  {second} -{' '}
                </Text>
                <View
                  style={[
                    styles.badge,
                    {
                      paddingHorizontal: 0.022 * w,
                      paddingVertical: 0.012 * h,
                      borderRadius: 0.07 * h,
                    },
                  ]}>
                  <Text style={{ fontFamily: UI_HEAVY, fontSize: 0.092 * h, color: '#FFFFFF' }}>
                    {badge}
                  </Text>
                </View>
              </View>
            </View>
            <View
              pointerEvents="none"
              style={[
                styles.box,
                {
                  left: 0.333 * w,
                  right: 0.27 * w,
                  top: 0.64 * h,
                  height: 0.16 * h,
                  justifyContent: 'center',
                },
              ]}>
              <Lines
                h={h}
                lines={[
                  {
                    text: cta,
                    size: 0.088,
                    lh: 0.12,
                    color: NAVY,
                    font: UI_HEAVY,
                    style: { letterSpacing: -0.2 },
                  },
                ]}
              />
            </View>
          </>
        );
      }}
    </ArtCard>
  );
}

/* ───────────────────────────── Quick actions ────────────────────────────── */

export function QuickArt({
  kind,
  title,
  subtitle,
  onPress,
}: {
  kind: 'fb' | 'tops';
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  const art = kind === 'fb' ? ART.quickFb : ART.quickTops;
  // subtitle wraps onto two lines like the mockup ("Подписывайтесь на нашу / официальную страницу")
  return (
    <ArtCard
      art={art}
      style={{ flex: art.ar }}
      onPress={onPress}
      accessibilityLabel={`${title}. ${subtitle}`}>
      {({ w, h }) => (
        <View
          pointerEvents="none"
          style={[
            styles.box,
            { left: (kind === 'fb' ? 0.345 : 0.375) * w, right: 0.1 * w, top: 0.18 * h },
          ]}>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            style={{
              fontFamily: UI_HEAVY,
              fontSize: 0.18 * h,
              lineHeight: 0.23 * h,
              color: '#0F172A',
            }}>
            {title}
          </Text>
          <Text
            numberOfLines={3}
            style={{
              marginTop: 0.03 * h,
              fontFamily: UI_SEMI,
              fontSize: 0.108 * h,
              lineHeight: 0.145 * h,
              color: '#475569',
            }}>
            {subtitle}
          </Text>
        </View>
      )}
    </ArtCard>
  );
}

/* ───────────────────── ХОЧУ УЗНАТЬ СТОИМОСТЬ ТУРА ───────────────────────── */

export function TourPriceArt({
  lang,
  line1,
  line2,
  onPress,
}: {
  lang: string;
  line1: string;
  line2: string;
  onPress: () => void;
}) {
  // Russian: David's own button, lettering included. Others: same art, live text.
  const ru = lang === 'ru';
  return (
    <ArtCard
      art={ru ? ART.tourRu : ART.tour}
      onPress={onPress}
      breathe
      accessibilityLabel={`${line1} ${line2}`}
      box={ru ? undefined : { left: 0.12, top: 0.1, right: 0.88, bottom: 0.9, center: true }}
      lines={
        ru
          ? undefined
          : [
              { text: line1, size: 0.3, lh: 0.36, color: '#FFFFFF', font: UI_HEAVY },
              { text: line2, size: 0.34, lh: 0.4, color: '#FFD60A', font: UI_HEAVY },
            ]
      }
    />
  );
}

/* ───────────────────────────── eSIM ──────────────────────────────────── */

export function EsimArt({
  title,
  subtitle,
  onPress,
}: {
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <ArtCard
      art={ART.esim}
      onPress={onPress}
      accessibilityLabel={`${title}. ${subtitle}`}
      box={{ left: 0.3, top: 0.17, right: 0.86 }}
      lines={[
        { text: title, size: 0.26, lh: 0.3, color: '#0F172A', font: UI_HEAVY },
        { text: subtitle, size: 0.155, lh: 0.2, color: '#64748B', font: UI_SEMI },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute' },
  row: { flexDirection: 'row', alignItems: 'center' },
  divider: { position: 'absolute', backgroundColor: 'rgba(255, 255, 255, 0.75)', borderRadius: 1 },
  balanceShadow: {
    textShadowColor: 'rgba(8, 40, 110, 0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  marketPill: { position: 'absolute', backgroundColor: 'rgba(70, 10, 130, 0.5)' },
  badge: { backgroundColor: '#1673E6' },
});
