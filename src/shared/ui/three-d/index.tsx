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
 * Glossy 3D bullhorn for the "your ad in the app" tile: red cone shaded as a
 * cylinder with a specular stripe, white rim round a deep bell, navy handle
 * and back cap, yellow sound waves. 52×44 box, pointing up-right.
 */
export function Megaphone3D({ size = 40, waves = true }: { size?: number; waves?: boolean }) {
  return (
    <Svg width={size} height={(size * 44) / 52} viewBox="0 0 52 44">
      <Defs>
        <LinearGradient id="mgBody" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FF8AA0" />
          <Stop offset="0.35" stopColor="#FF2D55" />
          <Stop offset="0.75" stopColor="#D1083A" />
          <Stop offset="1" stopColor="#8E0425" />
        </LinearGradient>
        <LinearGradient id="mgNavy" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#4B6CD8" />
          <Stop offset="0.5" stopColor="#1E3A8A" />
          <Stop offset="1" stopColor="#0F1F52" />
        </LinearGradient>
        <LinearGradient id="mgRim" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.6" stopColor="#E9EEF6" />
          <Stop offset="1" stopColor="#B9C4D6" />
        </LinearGradient>
        <RadialGradient id="mgBell" cx="0.62" cy="0.45" r="0.65">
          <Stop offset="0" stopColor="#2A0010" />
          <Stop offset="0.6" stopColor="#5C0420" />
          <Stop offset="1" stopColor="#A10A33" />
        </RadialGradient>
      </Defs>
      {/* soft shadow */}
      <Ellipse cx={25} cy={41.5} rx={15} ry={2} fill="#0B3B8C" opacity={0.18} />
      <G transform="rotate(-16 26 22)">
        {/* handle */}
        <Path
          d="M17 26.5 L23.5 24.5 L25.5 36.5 Q25.8 39 23.4 39.6 L20.6 40.2 Q18.3 40.4 18 38 Z"
          fill="url(#mgNavy)"
        />
        {/* back cap: a short cylinder */}
        <Rect x={4.5} y={16} width={7} height={12} rx={2} fill="url(#mgNavy)" />
        <Ellipse cx={4.5} cy={22} rx={2} ry={6} fill="#2B4AB8" />
        {/* cone */}
        <Path d="M11 16.2 L35 6.5 L35 37.5 L11 27.8 Z" fill="url(#mgBody)" />
        <Path d="M12 17.6 L34 9 L34 12.4 L12 19.6 Z" fill="#FFFFFF" opacity={0.5} />
        <Path d="M12 26.3 L34 34.4 L34 36 L12 27.4 Z" fill="#5A0018" opacity={0.35} />
        {/* bell: white rim, deep opening, a glint inside */}
        <Ellipse cx={35} cy={22} rx={5.6} ry={16} fill="url(#mgRim)" />
        <Ellipse cx={35.9} cy={22} rx={3.8} ry={13.2} fill="url(#mgBell)" />
        <Ellipse
          cx={36.4}
          cy={21}
          rx={2.6}
          ry={10.5}
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity={0.28}
          strokeWidth={0.8}
        />
        <Ellipse cx={33.6} cy={10.5} rx={1.2} ry={2.6} fill="#FFFFFF" opacity={0.9} />
      </G>
      {waves && (
        <G stroke="#FFD43B" strokeWidth={2.4} strokeLinecap="round" fill="none">
          <Path d="M41.5 9.5 Q46 15.5 43.5 23" />
          <Path d="M45.5 5 Q52 14 48.5 25" opacity={0.75} />
        </G>
      )}
    </Svg>
  );
}
