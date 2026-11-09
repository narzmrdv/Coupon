import React from 'react';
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
import { PLANE_PATH } from '@/shared/ui/three-d';

/**
 * Glossy icons for the home screen, drawn as vectors (David's mockups 09.11):
 * one light source from the top left, a darker lip underneath, a gloss band.
 * Each takes a `size` (box width) and keeps its own aspect.
 */

/** Blue play ball — "Просмотр рекламы". */
export function PlayBall({ size = 34 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36">
      <Defs>
        <RadialGradient id="pbFill" cx="0.38" cy="0.3" r="0.8">
          <Stop offset="0" stopColor="#5EB2FF" />
          <Stop offset="0.6" stopColor="#1C7BF0" />
          <Stop offset="1" stopColor="#0B4FC4" />
        </RadialGradient>
      </Defs>
      <Circle cx={18} cy={19.2} r={16} fill="#0A3A92" />
      <Circle cx={18} cy={17.6} r={16} fill="url(#pbFill)" />
      <Ellipse cx={14} cy={8.6} rx={8.5} ry={3.6} fill="#FFFFFF" fillOpacity={0.35} />
      <Path
        d="M14.6 11.4 L24.6 17.6 L14.6 23.8 Z"
        fill="#FFFFFF"
        stroke="#FFFFFF"
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Pale clock ball — the ad tile while the next ad is on cooldown. */
export function ClockBall({ size = 34 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36">
      <Circle cx={18} cy={18} r={16} fill="#E6F0FD" stroke="#BFD6F6" strokeWidth={1.2} />
      <Circle cx={18} cy={18} r={9.5} stroke="#5B8FD6" strokeWidth={2.2} fill="none" />
      <Path
        d="M18 12.6 V18 L21.6 20.2"
        stroke="#5B8FD6"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

function coin(cx: number, top: number, rx: number, ry: number, n: number, key: string) {
  const layers = [];
  for (let i = n - 1; i >= 0; i--) {
    const y = top + i * 3.4;
    layers.push(
      <G key={`${key}${i}`}>
        <Path
          d={`M ${cx - rx} ${y} v 3.2 a ${rx} ${ry} 0 0 0 ${rx * 2} 0 v -3.2 Z`}
          fill="#0B4FC4"
        />
        <Ellipse
          cx={cx}
          cy={y}
          rx={rx}
          ry={ry}
          fill={`url(#csTop)`}
          stroke="#0B4FC4"
          strokeWidth={0.6}
        />
      </G>
    );
  }
  return layers;
}

/** Two blue coin stacks with a plus — "Купить TWA". */
export function CoinsPlus({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={(size * 34) / 42} viewBox="0 0 42 34">
      <Defs>
        <LinearGradient id="csTop" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#7CC2FF" />
          <Stop offset="1" stopColor="#1F7FF2" />
        </LinearGradient>
      </Defs>
      {coin(28, 8, 11, 4.6, 5, 'r')}
      {coin(13, 14, 11, 4.6, 4, 'l')}
      <Path
        d="M13 11.6 v 4.8 M10.6 14 h 4.8"
        stroke="#FFFFFF"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** Outlined shopping bag — "Магазин". */
export function BagOutline({ size = 34 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36">
      <Path
        d="M6.5 12.5 h 23 l -1.6 18.2 a 2.4 2.4 0 0 1 -2.4 2.2 h -15 a 2.4 2.4 0 0 1 -2.4 -2.2 Z"
        fill="#EAF3FF"
        stroke="#1673E6"
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <Path
        d="M12.5 15.5 v -5 a 5.5 5.5 0 0 1 11 0 v 5"
        stroke="#1673E6"
        strokeWidth={2.4}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

/** 3D blue shopping bag with a white plane and a little gold crown — TWA Market. */
export function MarketBag3D({ size = 72 }: { size?: number }) {
  return (
    <Svg width={size} height={(size * 76) / 72} viewBox="0 0 72 76">
      <Defs>
        <LinearGradient id="mbFront" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#6FC3FF" />
          <Stop offset="0.55" stopColor="#1E86F2" />
          <Stop offset="1" stopColor="#0B4CC0" />
        </LinearGradient>
        <LinearGradient id="mbSide" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#1360D6" />
          <Stop offset="1" stopColor="#08378F" />
        </LinearGradient>
        <LinearGradient id="mbCrown" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFE680" />
          <Stop offset="1" stopColor="#F2A300" />
        </LinearGradient>
      </Defs>
      {/* shadow */}
      <Ellipse cx={37} cy={72} rx={25} ry={3.4} fill="#3B0B5E" fillOpacity={0.35} />
      {/* handle (back) */}
      <Path
        d="M24 26 v -6 a 12 12 0 0 1 24 0 v 6"
        stroke="#0A3E9E"
        strokeWidth={4.4}
        strokeLinecap="round"
        fill="none"
      />
      {/* side panel */}
      <Path d="M54 24 l 8 -4 l -2 44 l -8 5 Z" fill="url(#mbSide)" />
      {/* front */}
      <Path
        d="M12 24 h 42 l -2 45 a 3 3 0 0 1 -3 2.8 H 17 a 3 3 0 0 1 -3 -2.8 Z"
        fill="url(#mbFront)"
      />
      {/* top rim */}
      <Path d="M12 24 h 42 l 8 -4 H 20 Z" fill="#9AD4FF" />
      {/* handle (front) */}
      <Path
        d="M22 30 v -7 a 11 11 0 0 1 22 0 v 7"
        stroke="#E8F4FF"
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx={22} cy={31} r={2.4} fill="#0A3E9E" />
      <Circle cx={44} cy={31} r={2.4} fill="#0A3E9E" />
      {/* gloss */}
      <Path d="M16 27 h 10 l -3 38 h -6 Z" fill="#FFFFFF" fillOpacity={0.16} />
      {/* plane */}
      <G transform="translate(19.5 36) scale(1.15)">
        <Path d={PLANE_PATH} fill="#FFFFFF" />
      </G>
      {/* crown */}
      <Path
        d="M8 14 l 3 -9 l 5 6 l 4 -8 l 3 9 l -1 3.6 H 9 Z"
        fill="url(#mbCrown)"
        stroke="#C97C00"
        strokeWidth={0.8}
        strokeLinejoin="round"
        transform="rotate(-18 15 10)"
      />
    </Svg>
  );
}

/** 3D calendar with a "%" ball — the installment banner. */
export function CalendarPercent3D({ size = 64 }: { size?: number }) {
  const rings = [16, 26, 36, 46];
  const cells = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++)
      cells.push(
        <Rect
          key={`${r}${c}`}
          x={9 + c * 11.5}
          y={27 + r * 9.5}
          width={8.6}
          height={6.6}
          rx={1.8}
          fill="#CFE3FF"
        />
      );
  return (
    <Svg width={size} height={(size * 64) / 64} viewBox="0 0 64 64">
      <Defs>
        <LinearGradient id="cpHead" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#4DA3FF" />
          <Stop offset="1" stopColor="#135FD8" />
        </LinearGradient>
        <RadialGradient id="cpBall" cx="0.38" cy="0.3" r="0.8">
          <Stop offset="0" stopColor="#5EB2FF" />
          <Stop offset="1" stopColor="#0B4FC4" />
        </RadialGradient>
      </Defs>
      <Rect x={4} y={10} width={54} height={50} rx={9} fill="#9DBCE6" />
      <Rect x={4} y={8} width={54} height={50} rx={9} fill="#FFFFFF" />
      <Path d="M4 17 a 9 9 0 0 1 9 -9 h 36 a 9 9 0 0 1 9 9 v 5 H 4 Z" fill="url(#cpHead)" />
      {cells}
      {rings.map((x) => (
        <G key={x}>
          <Rect x={x - 2} y={3} width={4} height={10} rx={2} fill="#0B3E9E" />
          <Rect x={x - 1.2} y={3.4} width={1.4} height={6} rx={0.7} fill="#7FB6FF" />
        </G>
      ))}
      <Circle cx={47} cy={49.5} r={13} fill="#0A3A92" />
      <Circle cx={47} cy={48} r={13} fill="url(#cpBall)" stroke="#FFFFFF" strokeWidth={1.6} />
      <SvgText x={47} y={53} fontSize={14} fontWeight="900" fill="#FFFFFF" textAnchor="middle">
        %
      </SvgText>
    </Svg>
  );
}

/** Small outlined calendar-% glyph for the "Оформить рассрочку" button. */
export function CalendarPercentGlyph({ size = 26 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Rect
        x={2.5}
        y={5}
        width={19}
        height={18}
        rx={3.5}
        stroke="#1673E6"
        strokeWidth={2}
        fill="none"
      />
      <Path
        d="M2.5 10.5 h 19 M8 3 v 4 M16 3 v 4"
        stroke="#1673E6"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Circle cx={20} cy={20} r={6.6} fill="#1673E6" stroke="#FFFFFF" strokeWidth={1.4} />
      <SvgText x={20} y={23.2} fontSize={8.6} fontWeight="900" fill="#FFFFFF" textAnchor="middle">
        %
      </SvgText>
    </Svg>
  );
}

/** Facebook app tile with a red heart badge — quick actions. */
export function FacebookBadge({ size = 52 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 52 52">
      <Defs>
        <LinearGradient id="fbBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#3D9BFF" />
          <Stop offset="1" stopColor="#0F62E6" />
        </LinearGradient>
        <LinearGradient id="fbHeart" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FF6B7D" />
          <Stop offset="1" stopColor="#E3123A" />
        </LinearGradient>
      </Defs>
      <Rect x={2} y={4} width={42} height={42} rx={11} fill="#0A47B5" />
      <Rect x={2} y={2} width={42} height={42} rx={11} fill="url(#fbBg)" />
      <Path
        d="M27.2 44 V 28.6 h 5 l 0.8 -5.8 h -5.8 v -3.7 c 0 -1.7 0.5 -2.8 2.9 -2.8 h 3.1 v -5.2 c -0.5 -0.1 -2.4 -0.2 -4.5 -0.2 c -4.5 0 -7.5 2.7 -7.5 7.7 v 4.2 h -5 v 5.8 h 5 V 44 Z"
        fill="#FFFFFF"
      />
      <Circle cx={40} cy={40} r={10.5} fill="#FFFFFF" />
      <Path
        d="M40 46 c -0.4 0 -6.4 -3.6 -6.4 -8 c 0 -2 1.5 -3.4 3.3 -3.4 c 1.3 0 2.4 0.7 3.1 1.8 c 0.7 -1.1 1.8 -1.8 3.1 -1.8 c 1.8 0 3.3 1.4 3.3 3.4 c 0 4.4 -6 8 -6.4 8 Z"
        fill="url(#fbHeart)"
      />
    </Svg>
  );
}

/** Gold cup with a star and laurels — "Топы". */
export function Trophy3D({ size = 56 }: { size?: number }) {
  const leaves = (side: 1 | -1) =>
    [0, 1, 2, 3, 4].map((i) => {
      const a = (-110 + i * 26) * (Math.PI / 180);
      const r = 21;
      const x = 30 + side * Math.cos(a) * r * -1;
      const y = 30 + Math.sin(-a) * r * -1;
      const rot = side === 1 ? 200 - i * 26 : -20 + i * 26;
      return (
        <Ellipse
          key={`${side}${i}`}
          cx={x}
          cy={y}
          rx={2.6}
          ry={5.4}
          fill="url(#tpLeaf)"
          transform={`rotate(${rot} ${x} ${y})`}
        />
      );
    });
  return (
    <Svg width={size} height={(size * 56) / 60} viewBox="0 0 60 56">
      <Defs>
        <LinearGradient id="tpCup" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FFB300" />
          <Stop offset="0.35" stopColor="#FFE680" />
          <Stop offset="0.65" stopColor="#FFC21A" />
          <Stop offset="1" stopColor="#C77800" />
        </LinearGradient>
        <LinearGradient id="tpLeaf" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFE07A" />
          <Stop offset="1" stopColor="#E09A00" />
        </LinearGradient>
      </Defs>
      {leaves(1)}
      {leaves(-1)}
      {/* handles */}
      <Path
        d="M19 13 h -5 a 5 5 0 0 0 0 10 h 4 M41 13 h 5 a 5 5 0 0 1 0 10 h -4"
        stroke="#E39A00"
        strokeWidth={2.8}
        fill="none"
      />
      {/* cup */}
      <Path d="M18 9 h 24 v 6 a 12 12 0 0 1 -24 0 Z" fill="url(#tpCup)" />
      <Ellipse cx={30} cy={9} rx={12} ry={2.4} fill="#FFF1B0" />
      {/* stem + base */}
      <Path d="M27.5 27 h 5 l 1 7 h -7 Z" fill="#E7A000" />
      <Rect x={21.5} y={34} width={17} height={4.4} rx={1.6} fill="url(#tpCup)" />
      <Rect x={19.5} y={38} width={21} height={5.4} rx={2} fill="#B86E00" />
      {/* star */}
      <Path
        d="M30 12.2 l 1.9 3.9 l 4.3 0.6 l -3.1 3 l 0.7 4.3 l -3.8 -2 l -3.8 2 l 0.7 -4.3 l -3.1 -3 l 4.3 -0.6 Z"
        fill="#FFFFFF"
      />
      <Path
        d="M21 11 q 1 6 4 9"
        stroke="#FFFFFF"
        strokeOpacity={0.55}
        strokeWidth={1.6}
        fill="none"
      />
    </Svg>
  );
}
