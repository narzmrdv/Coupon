import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  Image as SvgImage,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { CoinStackShapes, PLANE_PATH } from '@/shared/ui/three-d';
import {
  SECTORS,
  SECTOR_ANGLE,
  sectorIndex,
  type Lang,
  type Sector,
  type SectorId,
} from '../model/sectors';

const VB = 400; // viewBox size
const C = VB / 2; // centre
const R_RIM_OUT = 198;
const R_RIM_IN = 178;
const R_DISC = 176;
const BULBS = 18;

const IMAGES: Partial<Record<SectorId, number>> = {
  hotel7: require('../../../../assets/wheel/hotel.jpg'),
  tour3: require('../../../../assets/wheel/tour.jpg'),
  excursion: require('../../../../assets/wheel/excursion.jpg'),
  gift: require('../../../../assets/gift_box.png'),
};

export type PrizeWheelHandle = {
  /** Spin to the given sector. Resolves when the wheel has stopped. */
  spinTo(id: SectorId): Promise<void>;
};

type Props = {
  size: number;
  lang: Lang;
};

/** Point on a circle, angle in degrees clockwise from 12 o'clock. */
function pt(r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return { x: C + r * Math.sin(a), y: C - r * Math.cos(a) };
}

function wedgePath(i: number) {
  const a0 = i * SECTOR_ANGLE - SECTOR_ANGLE / 2;
  const a1 = a0 + SECTOR_ANGLE;
  const p0 = pt(R_DISC, a0);
  const p1 = pt(R_DISC, a1);
  return `M${C} ${C} L${p0.x} ${p0.y} A${R_DISC} ${R_DISC} 0 0 1 ${p1.x} ${p1.y} Z`;
}

/** Chord width available at radius r inside one wedge (with side margins). */
const chordAt = (r: number) => 2 * r * Math.sin(((SECTOR_ANGLE / 2) * Math.PI) / 180) * 0.84;

/**
 * "Колесо удачи" after David's artwork: nine glossy wedges with pictures,
 * a gold rim with blinking bulbs, a gold pointer at the top and a gold hub.
 * Only the disc rotates; rim, bulbs, pointer and hub stay put.
 *
 * The wheel never chooses a prize. `spinTo(id)` is called with the sector
 * the SERVER returned and simply animates there.
 */
export const PrizeWheel = forwardRef<PrizeWheelHandle, Props>(function PrizeWheel(
  { size, lang },
  ref
) {
  const rotation = useRef(new Animated.Value(0)).current;
  const current = useRef(0); // degrees, unbounded
  const blink = useRef(new Animated.Value(0)).current;

  // Bulbs alternate — decorative, calm (1.1s per phase).
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(blink, {
          toValue: 1,
          duration: 550,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.delay(550),
        Animated.timing(blink, {
          toValue: 0,
          duration: 550,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.delay(550),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [blink]);

  useImperativeHandle(ref, () => ({
    async spinTo(id) {
      const i = sectorIndex(id);
      const reduce = await AccessibilityInfo.isReduceMotionEnabled().catch(() => false);
      // Land somewhere inside the wedge, not always dead centre — reads as real.
      const jitter = (Math.random() - 0.5) * SECTOR_ANGLE * 0.6;
      const targetMod = (360 - i * SECTOR_ANGLE + jitter + 360) % 360;
      const curMod = ((current.current % 360) + 360) % 360;
      const turns = reduce ? 1 : 6;
      const delta = turns * 360 + ((targetMod - curMod + 360) % 360);
      const to = current.current + delta;
      await new Promise<void>((resolve) => {
        Animated.timing(rotation, {
          toValue: to,
          duration: reduce ? 900 : 5200,
          // Fast start, long glide to rest — like a real wheel losing speed.
          easing: Easing.bezier(0.12, 0.72, 0.16, 1),
          useNativeDriver: true,
        }).start(() => resolve());
      });
      current.current = to;
    },
  }));

  const disc = useMemo(() => <Disc lang={lang} />, [lang]);
  const spin = rotation.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });

  return (
    <View style={{ width: size, height: size }} accessibilityRole="image">
      {/* rim (static) */}
      <Svg width={size} height={size} viewBox={`0 0 ${VB} ${VB}`} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="pwRim" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFF0A6" />
            <Stop offset="0.35" stopColor="#F5C23C" />
            <Stop offset="0.7" stopColor="#C98612" />
            <Stop offset="1" stopColor="#FFE08A" />
          </LinearGradient>
          <LinearGradient id="pwRimIn" x1="0" y1="1" x2="0" y2="0">
            <Stop offset="0" stopColor="#FFE9A0" />
            <Stop offset="1" stopColor="#A86A06" />
          </LinearGradient>
        </Defs>
        <Circle cx={C} cy={C + 3} r={R_RIM_OUT} fill="#6B3E00" opacity={0.35} />
        <Circle cx={C} cy={C} r={R_RIM_OUT} fill="url(#pwRim)" />
        <Circle cx={C} cy={C} r={R_RIM_IN + 3} fill="url(#pwRimIn)" />
      </Svg>

      {/* disc (rotates) */}
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: spin }] }]}>
        <Svg width={size} height={size} viewBox={`0 0 ${VB} ${VB}`}>
          {disc}
        </Svg>
      </Animated.View>

      {/* bulbs — two alternating sets */}
      <Bulbs
        size={size}
        odd={false}
        opacity={blink.interpolate({ inputRange: [0, 1], outputRange: [1, 0.35] })}
      />
      <Bulbs
        size={size}
        odd
        opacity={blink.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] })}
      />

      {/* hub + pointer (static) */}
      <Svg
        width={size}
        height={size}
        viewBox={`0 0 ${VB} ${VB}`}
        style={StyleSheet.absoluteFill}
        pointerEvents="none">
        <Defs>
          <RadialGradient id="pwHub" cx="0.4" cy="0.32" r="0.75">
            <Stop offset="0" stopColor="#FFF4B8" />
            <Stop offset="0.55" stopColor="#F2B526" />
            <Stop offset="1" stopColor="#B87405" />
          </RadialGradient>
          <LinearGradient id="pwPtr" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFF0A0" />
            <Stop offset="0.5" stopColor="#F5B71E" />
            <Stop offset="1" stopColor="#C27A06" />
          </LinearGradient>
        </Defs>
        {/* hub */}
        <Circle cx={C} cy={C + 3} r={40} fill="#5A3300" opacity={0.4} />
        <Circle cx={C} cy={C} r={40} fill="url(#pwHub)" stroke="#FFF3C4" strokeWidth={2.5} />
        <Circle
          cx={C}
          cy={C}
          r={31}
          fill="none"
          stroke="#B87405"
          strokeOpacity={0.6}
          strokeWidth={2}
        />
        <G transform={`translate(${C - 19} ${C - 19}) scale(1.6)`}>
          <Path d={PLANE_PATH} fill="#FFF8E1" stroke="#C88A12" strokeWidth={0.6} />
        </G>
        {/* pointer */}
        <G>
          <Path
            d={`M${C - 26} 4 Q${C} -2 ${C + 26} 4 L${C + 6} 46 Q${C} 54 ${C - 6} 46 Z`}
            fill="#6B3E00"
            opacity={0.35}
            transform="translate(0 3)"
          />
          <Path
            d={`M${C - 26} 4 Q${C} -2 ${C + 26} 4 L${C + 6} 46 Q${C} 54 ${C - 6} 46 Z`}
            fill="url(#pwPtr)"
            stroke="#FFF3C4"
            strokeWidth={2}
          />
          <G transform={`translate(${C - 10} 8) scale(0.85)`}>
            <Path d={PLANE_PATH} fill="#FFFFFF" />
          </G>
        </G>
      </Svg>
    </View>
  );
});

function Bulbs({
  size,
  odd,
  opacity,
}: {
  size: number;
  odd: boolean;
  opacity: Animated.AnimatedInterpolation<number>;
}) {
  const r = (R_RIM_OUT + R_RIM_IN) / 2;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Svg width={size} height={size} viewBox={`0 0 ${VB} ${VB}`}>
        <Defs>
          <RadialGradient id="pwBulb" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor="#FFFFFF" />
            <Stop offset="0.35" stopColor="#FFF6C2" />
            <Stop offset="0.6" stopColor="#FFD54A" stopOpacity="0.85" />
            <Stop offset="1" stopColor="#FFB300" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        {Array.from({ length: BULBS }, (_, k) => k)
          .filter((k) => k % 2 === (odd ? 1 : 0))
          .map((k) => {
            const p = pt(r, (k * 360) / BULBS + 10);
            return <Circle key={k} cx={p.x} cy={p.y} r={9} fill="url(#pwBulb)" />;
          })}
      </Svg>
    </Animated.View>
  );
}

/* ─────────────────────────────── disc ──────────────────────────────────── */

function Disc({ lang }: { lang: Lang }) {
  return (
    <G>
      <Defs>
        {SECTORS.map((s) => (
          <LinearGradient key={s.id} id={`pwS-${s.id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={s.colors[0]} />
            <Stop offset="1" stopColor={s.colors[1]} />
          </LinearGradient>
        ))}
        <RadialGradient id="pwShade" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0.55" stopColor="#000000" stopOpacity="0" />
          <Stop offset="1" stopColor="#000000" stopOpacity="0.28" />
        </RadialGradient>
        <ClipPath id="pwPhoto">
          <Rect x={C - 34} y={30} width={68} height={34} rx={7} />
        </ClipPath>
      </Defs>
      {SECTORS.map((s, i) => (
        <G key={s.id} transform={`rotate(${i * SECTOR_ANGLE} ${C} ${C})`}>
          {/* each wedge drawn at the top, then rotated into place */}
          <Path d={wedgePath(0)} fill={`url(#pwS-${s.id})`} />
          <SectorArt sector={s} />
          <SectorLabel sector={s} lang={lang} />
        </G>
      ))}
      {/* depth: darker towards the rim */}
      <Circle cx={C} cy={C} r={R_DISC} fill="url(#pwShade)" />
      {/* gold separators */}
      {SECTORS.map((_, i) => {
        const p = pt(R_DISC, i * SECTOR_ANGLE - SECTOR_ANGLE / 2);
        return <Path key={i} d={`M${C} ${C} L${p.x} ${p.y}`} stroke="#FFE08A" strokeWidth={3} />;
      })}
      {/* glossy highlight over the upper half */}
      <Path
        d={`M${C - R_DISC + 14} ${C - 10} A${R_DISC - 14} ${R_DISC - 14} 0 0 1 ${C + R_DISC - 14} ${C - 10} Q${C} ${C - 60} ${C - R_DISC + 14} ${C - 10} Z`}
        fill="#FFFFFF"
        opacity={0.1}
      />
    </G>
  );
}

function SectorArt({ sector }: { sector: Sector }) {
  const img = IMAGES[sector.id];
  switch (sector.id) {
    case 'hotel7':
    case 'tour3':
    case 'excursion':
      return (
        <G>
          <Rect x={C - 35} y={29} width={70} height={36} rx={8} fill="#FFFFFF" opacity={0.9} />
          <SvgImage
            href={img as any}
            x={C - 34}
            y={30}
            width={68}
            height={34}
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#pwPhoto)"
          />
        </G>
      );
    case 'gift':
      return (
        <SvgImage
          href={img as any}
          x={C - 19}
          y={24}
          width={38}
          height={46}
          preserveAspectRatio="xMidYMid meet"
        />
      );
    case 'twa1':
      return (
        <G transform={`translate(${C - 30} 22) scale(0.94)`}>
          <CoinStackShapes tone="blue" idPrefix="pw1" />
        </G>
      );
    case 'twa001':
      return (
        <G transform={`translate(${C - 22} 30) scale(0.7)`}>
          <CoinStackShapes tone="gold" showFront={false} idPrefix="pw001" />
        </G>
      );
    case 'twa5':
      return (
        <G transform={`translate(${C - 30} 22) scale(0.94)`}>
          <CoinStackShapes tone="gold" idPrefix="pw5" />
        </G>
      );
    case 'free_spin':
      // Circular "again" arrow in gold — reads as "spin once more".
      return (
        <G transform={`translate(${C - 20} 28)`}>
          <Circle cx={20} cy={20} r={19} fill="#FFFFFF" opacity={0.14} />
          <Path
            d="M31 14 A13 13 0 1 0 33 23"
            stroke="#FFD43B"
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
          />
          <Path d="M24 6 L33 13 L24 18 Z" fill="#FFD43B" />
        </G>
      );
    case 'empty':
    default:
      return (
        <G transform={`translate(${C - 15} 30)`}>
          <Path
            d="M3 3 L27 27 M27 3 L3 27"
            stroke="#5B6168"
            strokeWidth={8}
            strokeLinecap="round"
          />
          <Path
            d="M3 3 L27 27 M27 3 L3 27"
            stroke="#80868E"
            strokeWidth={4}
            strokeLinecap="round"
          />
        </G>
      );
  }
}

function SectorLabel({ sector, lang }: { sector: Sector; lang: Lang }) {
  const lines = sector.label[lang] ?? sector.label.ru;
  let r = 112; // radius of the first baseline
  return (
    <G>
      {lines.map((line, k) => {
        const big = /^\d+%$/.test(line);
        const max = big ? 20 : 12.5;
        // Fit each line into the wedge's chord at its radius.
        const fit = (chordAt(r) / (line.length * 0.64)) * (big ? 1.1 : 1);
        const fs = Math.max(7, Math.min(max, fit));
        const y = C - r + fs * 0.35;
        const el = (
          <G key={k}>
            <SvgText
              x={C}
              y={y + 1}
              fontSize={fs}
              fontWeight="900"
              fill="#000000"
              opacity={0.28}
              textAnchor="middle">
              {line}
            </SvgText>
            <SvgText
              x={C}
              y={y}
              fontSize={fs}
              fontWeight="900"
              fill={big ? '#FFE14D' : sector.ink}
              textAnchor="middle">
              {line}
            </SvgText>
          </G>
        );
        r -= fs + 2.5;
        return el;
      })}
    </G>
  );
}
