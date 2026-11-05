import React, { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

/**
 * Glossy "3D" building blocks drawn in SVG — the look of David's mockups
 * (yellow game-style pill, stacked coins, red "-%" tag, blue arrow ball)
 * without baking text into a bitmap, so labels stay translatable and sharp.
 */

/** Filled plane glyph, 24×24 box (Lucide "Plane" outline, filled). */
export const PLANE_PATH =
  'M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z';

/* ─────────────────────────────── Gold pill ─────────────────────────────── */

type PillProps = {
  /** Height of the darker "lip" under the face — what makes it read as 3D. */
  depth?: number;
  radius?: number;
  style?: ViewStyle;
  children?: React.ReactNode;
};

/**
 * Yellow game-style pill: dark-orange lip below, warm gradient face, a light
 * inner rim and a gloss band over the top half. Sized by its children; the
 * SVG is measured and drawn in real pixels so the corners never stretch.
 */
export function GoldPill({ depth = 5, radius, style, children }: PillProps) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== size.w || height !== size.h) setSize({ w: width, h: height });
  };
  const { w, h } = size;
  const faceH = Math.max(0, h - depth);
  const r = radius ?? faceH / 2;

  return (
    <View style={[{ paddingBottom: depth }, style]} onLayout={onLayout}>
      {w > 0 && (
        <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
          <Defs>
            <LinearGradient id="gpLip" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#E08A00" />
              <Stop offset="1" stopColor="#A85700" />
            </LinearGradient>
            <LinearGradient id="gpFace" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#FFF38A" />
              <Stop offset="0.42" stopColor="#FFD52E" />
              <Stop offset="1" stopColor="#FFAC00" />
            </LinearGradient>
            <LinearGradient id="gpGloss" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.75" />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
            </LinearGradient>
          </Defs>
          {/* lip */}
          <Rect x={0} y={depth} width={w} height={faceH} rx={r} fill="url(#gpLip)" />
          {/* face */}
          <Rect
            x={0.75}
            y={0.75}
            width={w - 1.5}
            height={faceH - 1.5}
            rx={r}
            fill="url(#gpFace)"
            stroke="#C77A00"
            strokeWidth={1.5}
          />
          {/* inner light rim */}
          <Rect
            x={3}
            y={3}
            width={w - 6}
            height={faceH - 6}
            rx={Math.max(0, r - 2.5)}
            fill="none"
            stroke="#FFFBD6"
            strokeOpacity={0.9}
            strokeWidth={1.5}
          />
          {/* gloss */}
          <Rect
            x={w * 0.06}
            y={4}
            width={w * 0.88}
            height={faceH * 0.42}
            rx={faceH * 0.21}
            fill="url(#gpGloss)"
          />
        </Svg>
      )}
      {children}
    </View>
  );
}

/* ─────────────────────────────── Coin stack ────────────────────────────── */

type CoinTone = 'blue' | 'gold';
const TONES: Record<
  CoinTone,
  { top: [string, string]; side: [string, string]; rim: string; glyph: string }
> = {
  blue: {
    top: ['#7CC8FF', '#1E7FE0'],
    side: ['#1663C2', '#0B3F86'],
    rim: '#D4EEFF',
    glyph: '#FFFFFF',
  },
  gold: {
    top: ['#FFF0A0', '#F2B21B'],
    side: ['#C98A0A', '#8A5A00'],
    rim: '#FFF7CF',
    glyph: '#B87400',
  },
};

/**
 * Stack of flat coins with one big upright coin in front — the icon from
 * David's "Купить TWA" mockup (blue) and from the wheel's TWA sectors (gold).
 * Box is 64×52; scale with `size` (width in px).
 */
/** Coin stack as SVG shapes in a 64×52 box — embed inside another <Svg>. */
export function CoinStackShapes({
  tone = 'blue',
  showFront = true,
  idPrefix = 'cs',
}: {
  tone?: CoinTone;
  showFront?: boolean;
  idPrefix?: string;
}) {
  const t = TONES[tone];
  const id = `${idPrefix}-${tone}`;
  const flat = (cx: number, cy: number) => (
    <G key={`${cx}-${cy}`}>
      <Path d={`M${cx - 15} ${cy} v5 a15 5.5 0 0 0 30 0 v-5 z`} fill={`url(#${id}-side)`} />
      <Ellipse
        cx={cx}
        cy={cy}
        rx={15}
        ry={5.5}
        fill={`url(#${id}-top)`}
        stroke={t.rim}
        strokeWidth={0.8}
      />
    </G>
  );
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}-top`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={t.top[0]} />
          <Stop offset="1" stopColor={t.top[1]} />
        </LinearGradient>
        <LinearGradient id={`${id}-side`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={t.side[0]} />
          <Stop offset="1" stopColor={t.side[1]} />
        </LinearGradient>
        <RadialGradient id={`${id}-face`} cx="0.35" cy="0.3" r="0.8">
          <Stop offset="0" stopColor={t.top[0]} />
          <Stop offset="1" stopColor={t.top[1]} />
        </RadialGradient>
      </Defs>
      {flat(18, 40)}
      {flat(18, 33)}
      {flat(18, 26)}
      {showFront && (
        <G>
          <Circle cx={42} cy={30} r={17} fill={t.side[1]} />
          <Circle
            cx={40}
            cy={29}
            r={17}
            fill={`url(#${id}-face)`}
            stroke={t.rim}
            strokeWidth={1.4}
          />
          <Circle
            cx={40}
            cy={29}
            r={12.5}
            fill="none"
            stroke={t.rim}
            strokeOpacity={0.55}
            strokeWidth={1}
          />
          <G transform="translate(31 20) scale(0.75)">
            <Path d={PLANE_PATH} fill={t.glyph} />
          </G>
          <Path
            d="M29 22 a13 13 0 0 1 9 -8"
            stroke="#FFFFFF"
            strokeOpacity={0.8}
            strokeWidth={2}
            strokeLinecap="round"
            fill="none"
          />
        </G>
      )}
    </G>
  );
}

/**
 * Stack of flat coins with one big upright coin in front — the icon from
 * David's "Купить TWA" mockup (blue) and from the wheel's TWA sectors (gold).
 */
export function CoinStack({
  size = 64,
  tone = 'blue',
  showFront = true,
}: {
  size?: number;
  tone?: CoinTone;
  showFront?: boolean;
}) {
  return (
    <Svg width={size} height={(size * 52) / 64} viewBox="0 0 64 52">
      <CoinStackShapes tone={tone} showFront={showFront} />
    </Svg>
  );
}

/* ────────────────────────────── "-%" tag ───────────────────────────────── */

export function DiscountTag({ size = 30 }: { size?: number }) {
  return (
    <Svg width={size} height={(size * 26) / 34} viewBox="0 0 34 26">
      <Defs>
        <LinearGradient id="dtFill" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FF6B6B" />
          <Stop offset="1" stopColor="#D0101E" />
        </LinearGradient>
      </Defs>
      {/* sparks */}
      <Path d="M27 3 l3 -3 M31 7 l3 -1" stroke="#FFD43B" strokeWidth={1.8} strokeLinecap="round" />
      <G transform="rotate(-12 15 15)">
        <Rect x={2} y={6} width={25} height={17} rx={4} fill="#9E0A14" />
        <Rect
          x={2}
          y={4}
          width={25}
          height={17}
          rx={4}
          fill="url(#dtFill)"
          stroke="#FFFFFF"
          strokeWidth={1.2}
        />
        <SvgText
          x={14.5}
          y={16.6}
          fontSize={11}
          fontWeight="900"
          fill="#FFFFFF"
          textAnchor="middle">
          -%
        </SvgText>
      </G>
    </Svg>
  );
}

/* ───────────────────────────── Arrow ball ──────────────────────────────── */

export function ArrowBall({ size = 30 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        <RadialGradient id="abFill" cx="0.4" cy="0.3" r="0.75">
          <Stop offset="0" stopColor="#6CBBFF" />
          <Stop offset="1" stopColor="#1250CC" />
        </RadialGradient>
      </Defs>
      <Circle cx={16} cy={17} r={14.5} fill="#0B3A93" />
      <Circle cx={16} cy={15.5} r={14.5} fill="url(#abFill)" stroke="#BFE0FF" strokeWidth={1} />
      <Ellipse cx={13} cy={8.5} rx={7} ry={3.2} fill="#FFFFFF" fillOpacity={0.45} />
      <Path
        d="M13.5 9.5 L19.5 15.5 L13.5 21.5"
        stroke="#FFFFFF"
        strokeWidth={3.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

/* ───────────────────────────── Megaphone ───────────────────────────────── */

/**
 * Glossy red megaphone for the "your ad here" tile: horn with a white rim,
 * dark back cap, handle, yellow sparks at the mouth. 44×40 box, pointing
 * up-right; `sparks` lets the caller blink them.
 */
export function Megaphone3D({ size = 40, sparks = true }: { size?: number; sparks?: boolean }) {
  return (
    <Svg width={size} height={(size * 40) / 44} viewBox="0 0 44 40">
      <Defs>
        <LinearGradient id="mgHorn" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FF6B8E" />
          <Stop offset="0.55" stopColor="#F0164F" />
          <Stop offset="1" stopColor="#B00838" />
        </LinearGradient>
        <LinearGradient id="mgRim" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#D6DEEA" />
        </LinearGradient>
        <RadialGradient id="mgMouth" cx="0.4" cy="0.4" r="0.7">
          <Stop offset="0" stopColor="#7A0626" />
          <Stop offset="1" stopColor="#3A0212" />
        </RadialGradient>
      </Defs>
      {sparks && (
        <Path
          d="M37 6 l3 -4 M40.5 12 l3.5 -1.5 M34 3 l0.5 -3"
          stroke="#FFD43B"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      )}
      <G transform="rotate(-18 22 22)">
        {/* handle */}
        <Rect x={15} y={27} width={6} height={10} rx={2.5} fill="#1E3A8A" />
        {/* back cap */}
        <Rect x={4} y={17} width={7} height={11} rx={3} fill="#1E3A8A" />
        <Rect x={5.5} y={18.5} width={2} height={8} rx={1} fill="#FFFFFF" opacity={0.25} />
        {/* horn */}
        <Path d="M10 18 L32 8 L32 37 L10 27 Z" fill="url(#mgHorn)" />
        <Path d="M10 18 L32 8 L32 13 L10 20.5 Z" fill="#FFFFFF" opacity={0.3} />
        {/* mouth: rim and opening */}
        <Ellipse cx={32} cy={22.5} rx={5} ry={14.5} fill="url(#mgRim)" />
        <Ellipse cx={32.6} cy={22.5} rx={3} ry={11.5} fill="url(#mgMouth)" />
      </G>
    </Svg>
  );
}
