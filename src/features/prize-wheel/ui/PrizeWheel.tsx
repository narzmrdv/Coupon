import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  RadialGradient,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { CoinStack } from '@/shared/ui/three-d';
import { GAME_FONT, GAME_FONT_BOLD } from '@/shared/ui/fonts';
import { ART } from '../model/art.generated';
import { SECTORS, type Lang, type SectorId } from '../model/sectors';

/**
 * The wheel screen art is David's reference image itself, split into layers
 * (see scripts/wheel-art/build.py):
 *
 *   background scene (rim, bulbs, palms, title sign — static)
 *   └ disc (spins; un-squashed to a circle, squashed back on screen)
 *     └ labels (UK/EN only — the RU disc keeps the original lettering)
 *   bulb glow (blinks)   hub (static)   pointer tip (static)   spin button
 *
 * Every layer is placed in reference pixels × one scale factor, so they line
 * up exactly with the artwork on any screen width.
 */

const BG = {
  ru: require('../../../../assets/wheel/wheel_bg_ru.jpg'),
  intl: require('../../../../assets/wheel/wheel_bg_intl.jpg'),
};
const DISC = {
  ru: require('../../../../assets/wheel/wheel_disc_ru.jpg'),
  intl: require('../../../../assets/wheel/wheel_disc_intl.jpg'),
};
const HUB = require('../../../../assets/wheel/wheel_hub.png');
const POINTER = require('../../../../assets/wheel/wheel_pointer.png');
const BUTTON = require('../../../../assets/wheel/wheel_button.png');

const [CX, CY] = ART.center;
const SQUASH = ART.ry / ART.rx;
/** Width of the artwork that fills the screen (ref px). The rest of the 920px
 *  background is decoration that may be cropped on narrow phones. */
export const VIEW_W = 900;
const VIEW_X0 = CX - VIEW_W / 2;

export type PrizeWheelHandle = { spinTo(id: SectorId): Promise<void> };

type Props = {
  /** Screen width in pt — the art is fitted to it. */
  width: number;
  /** Where the top edge of the 1254px artwork sits, in pt. */
  top: number;
  lang: Lang;
  title: string;
  subtitle: string;
  buttonTitle: string;
  /** Second line under the button title ("0.01 TWA" / "бесплатно"); none while spinning. */
  buttonSub?: string;
  buttonCoin?: boolean;
  buttonDisabled?: boolean;
  freeSpins?: number;
  onPressButton: () => void;
};

export const PrizeWheel = forwardRef<PrizeWheelHandle, Props>(function PrizeWheel(
  {
    width,
    top,
    lang,
    title,
    subtitle,
    buttonTitle,
    buttonSub,
    buttonCoin,
    buttonDisabled,
    freeSpins = 0,
    onPressButton,
  },
  ref
) {
  const s = width / VIEW_W;
  const X = (x: number) => (x - VIEW_X0) * s;
  const Y = (y: number) => top + y * s;
  const intl = lang !== 'ru';

  const rotation = useRef(new Animated.Value(0)).current;
  const current = useRef(0);
  const blink = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(blink, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.delay(380),
        Animated.timing(blink, {
          toValue: 0,
          duration: 420,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.delay(380),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [blink]);

  useImperativeHandle(ref, () => ({
    async spinTo(id) {
      const sec = ART.sectors.find((x) => x.id === id) ?? ART.sectors[ART.sectors.length - 1];
      const reduce = await AccessibilityInfo.isReduceMotionEnabled().catch(() => false);
      // Stop somewhere inside the wedge (not always dead centre), never on a divider.
      const room = Math.max(0, sec.width / 2 - 6);
      const jitter = (Math.random() * 2 - 1) * room * 0.8;
      const targetMod = (((-sec.center + jitter) % 360) + 360) % 360;
      const curMod = ((current.current % 360) + 360) % 360;
      const delta = (reduce ? 1 : 6) * 360 + ((targetMod - curMod + 360) % 360);
      const to = current.current + delta;
      await new Promise<void>((resolve) =>
        Animated.timing(rotation, {
          toValue: to,
          duration: reduce ? 900 : 5600,
          // quick kick, long glide to rest — a real wheel losing speed
          easing: Easing.bezier(0.1, 0.75, 0.15, 1),
          useNativeDriver: true,
        }).start(() => resolve())
      );
      current.current = to;
    },
  }));

  const bulbs = useMemo(() => dedupe(ART.bulbs as unknown as [number, number][], 16), []);
  const spin = rotation.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });
  const R = ART.discR * s;
  const box = (b: readonly number[]) => ({
    left: X(b[0]),
    top: Y(b[1]),
    width: (b[2] - b[0]) * s,
    height: (b[3] - b[1]) * s,
  });
  const bb = ART.buttonBox;
  const pressTo = (v: number) =>
    Animated.timing(press, {
      toValue: v,
      duration: 140,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* background scene */}
      <Image
        source={intl ? BG.intl : BG.ru}
        style={{
          position: 'absolute',
          left: 0,
          top: Y(-ART.bg.topExt),
          width,
          height: ART.bg.h * s,
        }}
        resizeMode="stretch"
      />

      {intl && <TitleOverlay s={s} X={X} Y={Y} title={title} subtitle={subtitle} />}

      {/* disc */}
      <View
        style={{
          position: 'absolute',
          left: X(CX) - R,
          top: Y(CY) - R,
          width: 2 * R,
          height: 2 * R,
          transform: [{ scaleY: SQUASH }],
        }}
        pointerEvents="none">
        <Animated.View
          style={{
            width: 2 * R,
            height: 2 * R,
            borderRadius: R,
            overflow: 'hidden',
            transform: [{ rotate: spin }],
          }}>
          <Image source={intl ? DISC.intl : DISC.ru} style={{ width: 2 * R, height: 2 * R }} />
          {intl && <DiscLabels size={2 * R} lang={lang} />}
        </Animated.View>
      </View>

      {/* bulbs: two alternating sets */}
      <BulbLayer
        bulbs={bulbs}
        odd={false}
        X={X}
        Y={Y}
        s={s}
        w={width}
        h={Y(ART.refSize)}
        opacity={blink}
      />
      <BulbLayer
        bulbs={bulbs}
        odd
        X={X}
        Y={Y}
        s={s}
        w={width}
        h={Y(ART.refSize)}
        opacity={blink.interpolate({ inputRange: [0, 1], outputRange: [1, 0] })}
      />

      <Image source={HUB} style={[styles.abs, box(ART.hubBox)]} />
      <Image source={POINTER} style={[styles.abs, box(ART.pointerBox)]} />

      {/* spin button */}
      <Pressable
        onPress={onPressButton}
        disabled={buttonDisabled}
        onPressIn={() => pressTo(0.97)}
        onPressOut={() => pressTo(1)}
        accessibilityRole="button"
        accessibilityState={{ disabled: buttonDisabled }}
        accessibilityLabel={[buttonTitle, buttonSub].filter(Boolean).join(', ')}
        style={[styles.abs, box(bb)]}>
        <Animated.View
          style={{ flex: 1, transform: [{ scale: press }], opacity: buttonDisabled ? 0.82 : 1 }}>
          <Image source={BUTTON} style={StyleSheet.absoluteFill} resizeMode="stretch" />
          <Svg
            style={StyleSheet.absoluteFill}
            width={(bb[2] - bb[0]) * s}
            height={(bb[3] - bb[1]) * s}
            viewBox={`0 0 ${bb[2] - bb[0]} ${bb[3] - bb[1]}`}>
            <ButtonLabel
              w={bb[2] - bb[0]}
              title={buttonTitle}
              sub={buttonSub}
              hasSub={!!buttonSub}
            />
          </Svg>
          {buttonSub && buttonCoin && (
            <View
              style={{
                position: 'absolute',
                left: ((bb[2] - bb[0]) / 2 + 30 - subWidth(buttonSub) / 2 - 66) * s,
                top: (1100 - bb[1]) * s,
              }}>
              <CoinStack size={58 * s} tone="gold" showFront={false} />
            </View>
          )}
        </Animated.View>
        {freeSpins > 0 && (
          <View style={[styles.badge, { right: 26 * s, top: -6 * s }]}>
            <Svg width={56 * s} height={56 * s} viewBox="0 0 56 56">
              <Circle cx={28} cy={28} r={26} fill="#E5162A" stroke="#FFFFFF" strokeWidth={4} />
              <SvgText
                x={28}
                y={37}
                fontSize={26}
                fontFamily={GAME_FONT}
                fill="#FFFFFF"
                textAnchor="middle">
                {String(freeSpins)}
              </SvgText>
            </Svg>
          </View>
        )}
      </Pressable>
    </View>
  );
});

/* ─────────────────────────────── layers ────────────────────────────────── */

function dedupe(points: [number, number][], d: number) {
  const out: [number, number][] = [];
  for (const p of points)
    if (!out.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < d)) out.push(p);
  // order around the wheel so "odd/even" alternates neighbours
  return out.sort((a, b) => Math.atan2(a[0] - CX, CY - a[1]) - Math.atan2(b[0] - CX, CY - b[1]));
}

function BulbLayer({
  bulbs,
  odd,
  X,
  Y,
  s,
  w,
  h,
  opacity,
}: {
  w: number;
  h: number;
  bulbs: [number, number][];
  odd: boolean;
  X: (x: number) => number;
  Y: (y: number) => number;
  s: number;
  opacity: Animated.Value | Animated.AnimatedInterpolation<number>;
}) {
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Svg width={w} height={h}>
        <Defs>
          <RadialGradient id={`bulb${odd ? 1 : 0}`} cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
            <Stop offset="0.3" stopColor="#FFF4C2" stopOpacity="0.8" />
            <Stop offset="1" stopColor="#FFC93A" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        {bulbs
          .filter((_, i) => i % 2 === (odd ? 1 : 0))
          .map(([x, y], i) => (
            <Circle key={i} cx={X(x)} cy={Y(y)} r={24 * s} fill={`url(#bulb${odd ? 1 : 0})`} />
          ))}
      </Svg>
    </Animated.View>
  );
}

/** UK/EN wedge labels, drawn where the RU lettering was erased. */
function DiscLabels({ size, lang }: { size: number; lang: Lang }) {
  const D = ART.discR * 2;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${D} ${D}`} style={StyleSheet.absoluteFill}>
      {SECTORS.map((sec) => {
        const L = ART.labels[sec.id as keyof typeof ART.labels];
        if (!L) return null;
        const lines = sec.label[lang] ?? sec.label.ru;
        const maxChars = Math.max(
          ...lines.filter((l) => !/^\d+%$/.test(l)).map((l) => l.length),
          1
        );
        const lineH = L.h / L.lines;
        const fs = Math.min(lineH * 0.9, (L.w * 0.98) / (maxChars * 0.64));
        const cx = ART.discR + L.cx;
        const sizes = lines.map((l) => (/^\d+%$/.test(l) ? fs * 1.45 : fs));
        const total = sizes.reduce((a, b) => a + b * 1.02, 0);
        let y = ART.discR + L.cy - total / 2;
        const dark = sec.id === 'twa001';
        return (
          <G key={sec.id}>
            {lines.map((line, k) => {
              const f = sizes[k];
              y += f * 1.02;
              const big = /^\d+%$/.test(line);
              const fill = big ? '#FFE52E' : dark ? '#1A1200' : '#FFFFFF';
              return (
                <G key={k}>
                  <SvgText
                    x={cx + 2}
                    y={y - f * 0.18 + 3}
                    fontSize={f}
                    fontFamily={GAME_FONT}
                    textAnchor="middle"
                    fill="#000"
                    opacity={dark ? 0.15 : 0.45}>
                    {line}
                  </SvgText>
                  {!dark && (
                    <SvgText
                      x={cx}
                      y={y - f * 0.18}
                      fontSize={f}
                      fontFamily={GAME_FONT}
                      textAnchor="middle"
                      fill="none"
                      stroke={big ? '#5A2A00' : '#1B0F3A'}
                      strokeWidth={f * 0.12}
                      strokeLinejoin="round">
                      {line}
                    </SvgText>
                  )}
                  <SvgText
                    x={cx}
                    y={y - f * 0.18}
                    fontSize={f}
                    fontFamily={GAME_FONT}
                    textAnchor="middle"
                    fill={fill}>
                    {line}
                  </SvgText>
                </G>
              );
            })}
          </G>
        );
      })}
    </Svg>
  );
}

/** UK/EN title + subtitle in gold game lettering over the erased sign. */
function TitleOverlay({
  s,
  X,
  Y,
  title,
  subtitle,
}: {
  s: number;
  X: (x: number) => number;
  Y: (y: number) => number;
  title: string;
  subtitle: string;
}) {
  const [tx0, ty0, tx1, ty1] = ART.titleBox;
  const [sx0, sy0, sx1, sy1] = ART.subBox;
  const W = tx1 - tx0;
  const text = title.toUpperCase();
  const fs = Math.min((ty1 - ty0) * 0.86, (W * 1.0) / (text.length * 0.66));
  const sub = splitTwo(subtitle);
  const sfs = Math.min(
    ((sy1 - sy0) / 2) * 0.92,
    ((sx1 - sx0) * 1.05) / (Math.max(...sub.map((l) => l.length)) * 0.56)
  );
  const vbW = ART.bg.w;
  return (
    <View
      style={{
        position: 'absolute',
        left: X(ART.bg.x0),
        top: Y(0),
        width: vbW * s,
        height: 260 * s,
      }}
      pointerEvents="none">
      <Svg width={vbW * s} height={260 * s} viewBox={`${ART.bg.x0} 0 ${vbW} 260`}>
        <Defs>
          <LinearGradient id="ttlGold" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFF7B8" />
            <Stop offset="0.45" stopColor="#FFCB2E" />
            <Stop offset="1" stopColor="#F08C00" />
          </LinearGradient>
        </Defs>
        {/* extrusion */}
        {[10, 7, 4].map((d) => (
          <SvgText
            key={d}
            x={(tx0 + tx1) / 2}
            y={ty1 - 14 + d}
            fontSize={fs}
            fontFamily={GAME_FONT}
            textAnchor="middle"
            fill="#7A3300"
            stroke="#4A1D00"
            strokeWidth={10}
            strokeLinejoin="round">
            {text}
          </SvgText>
        ))}
        <SvgText
          x={(tx0 + tx1) / 2}
          y={ty1 - 14}
          fontSize={fs}
          fontFamily={GAME_FONT}
          textAnchor="middle"
          fill="url(#ttlGold)"
          stroke="#5A2600"
          strokeWidth={6}
          strokeLinejoin="round">
          {text}
        </SvgText>
        <SvgText
          x={(tx0 + tx1) / 2}
          y={ty1 - 14}
          fontSize={fs}
          fontFamily={GAME_FONT}
          textAnchor="middle"
          fill="url(#ttlGold)">
          {text}
        </SvgText>
        {sub.map((line, i) => (
          <G key={i}>
            <SvgText
              x={(sx0 + sx1) / 2}
              y={sy0 + sfs * (i + 1) + i * 4 + 2}
              fontSize={sfs}
              fontFamily={GAME_FONT_BOLD}
              textAnchor="middle"
              fill="#2A1200"
              opacity={0.6}>
              {line}
            </SvgText>
            <SvgText
              x={(sx0 + sx1) / 2}
              y={sy0 + sfs * (i + 1) + i * 4}
              fontSize={sfs}
              fontFamily={GAME_FONT_BOLD}
              textAnchor="middle"
              fill="#FFF0D2">
              {line}
            </SvgText>
          </G>
        ))}
      </Svg>
    </View>
  );
}

function ButtonLabel({
  w,
  title,
  sub,
  hasSub,
}: {
  w: number;
  title: string;
  sub?: string;
  hasSub: boolean;
}) {
  const t = title.toUpperCase();
  const fs = Math.min(66, (w * 0.62) / (t.length * 0.66));
  const ty = hasSub ? 1084 - ART.buttonBox[1] : 1124 - ART.buttonBox[1];
  return (
    <G>
      <SvgText
        x={w / 2}
        y={ty + 2}
        fontSize={fs}
        fontFamily={GAME_FONT}
        textAnchor="middle"
        fill="#FFF3B0"
        opacity={0.7}>
        {t}
      </SvgText>
      <SvgText
        x={w / 2}
        y={ty}
        fontSize={fs}
        fontFamily={GAME_FONT}
        textAnchor="middle"
        fill="#2B1300">
        {t}
      </SvgText>
      {sub && (
        <SvgText
          x={w / 2 + 30}
          y={1146 - ART.buttonBox[1]}
          fontSize={44}
          fontFamily={GAME_FONT}
          textAnchor="middle"
          fill="#2B1300">
          {sub}
        </SvgText>
      )}
    </G>
  );
}

/** Approx. width of the button's second line in reference px (for the coin icon). */
function subWidth(sub: string) {
  return sub.length * 44 * 0.6;
}

function splitTwo(text: string): string[] {
  const words = text.split(' ');
  if (words.length < 3) return [text];
  let best = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ').length;
    const b = words.slice(i).join(' ').length;
    if (Math.abs(a - b) < bestDiff) {
      bestDiff = Math.abs(a - b);
      best = i;
    }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  badge: { position: 'absolute' },
});
