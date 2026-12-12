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
import Svg, { Circle, Defs, G, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';
import { CoinStack } from '@/shared/ui/three-d';
import { usePressPulse } from '@/shared/ui/PressPulse';
import { GAME_FONT } from '@/shared/ui/fonts';
import { ART } from '../model/art.generated';
import { SECTORS, type Lang, type SectorId } from '../model/sectors';

/**
 * The wheel screen is David's artwork itself, split into layers
 * (scripts/wheel-art/build.py):
 *
 *   background scene (rim, palms, pool — static)
 *   title sign (David's lettering, one layer per language)
 *   disc (spins; un-squashed to a circle, squashed back on screen) + labels
 *   lamps on the rim (a running light)   hub   pointer (ticks)   spin button
 *
 * Every layer is placed in reference pixels × one scale factor, so they line
 * up exactly with the artwork on any screen width. Wedge and button labels are
 * drawn in code with one font; the title is David's own lettering per language.
 */

const BG = require('../../../../assets/wheel/wheel_bg.jpg');
// Discs drawn with each language's wedge labels (Alex's art, 11.11)
const DISCS: Record<Lang, number> = {
  ru: require('../../../../assets/wheel/wheel_disc_ru.jpg'),
  uk: require('../../../../assets/wheel/wheel_disc_uk.jpg'),
  en: require('../../../../assets/wheel/wheel_disc_en.jpg'),
};
const BAKED_LABELS = 'bakedLabels' in ART && !!(ART as any).bakedLabels;
const HUB = require('../../../../assets/wheel/wheel_hub.png');
const POINTER = require('../../../../assets/wheel/wheel_pointer.png');
const BUTTON = require('../../../../assets/wheel/wheel_button.png');
const TITLES: Record<Lang, number> = {
  ru: require('../../../../assets/wheel/title_ru.png'),
  uk: require('../../../../assets/wheel/title_uk.png'),
  en: require('../../../../assets/wheel/title_en.png'),
};

const [CX, CY] = ART.center;
const SQUASH = ART.ry / ART.rx;
/** Width of the artwork that fills the screen (ref px). */
export const VIEW_W = 900;
const VIEW_X0 = CX - VIEW_W / 2;

/** One curve for the spin and for the pointer ticks, so they stay in step. */
const SPIN_EASE = Easing.bezier(0.1, 0.75, 0.15, 1);
const SPIN_MS = 5600;

/** Separator angles (deg, clockwise from 12 o'clock) — where the pointer ticks. */
const SEPARATORS = ART.sectors.map((s) => (s.center - s.width / 2 + 360) % 360);

export type PrizeWheelHandle = { spinTo(id: SectorId): Promise<void> };

type Props = {
  width: number;
  /** Where the top edge of the 1254px artwork sits, in pt. */
  top: number;
  lang: Lang;
  title: string;
  subtitle: string;
  buttonTitle: string;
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

  const rotation = useRef(new Animated.Value(0)).current;
  const current = useRef(0);
  const tick = useRef(new Animated.Value(0)).current;
  const lamps = useLamps(ART.bulbs.length);
  const btn = usePressPulse({
    ringRadius: ((ART.buttonBox[3] - ART.buttonBox[1]) * (width / VIEW_W)) / 2,
  });

  useImperativeHandle(ref, () => ({
    async spinTo(id) {
      const sec = ART.sectors.find((x) => x.id === id) ?? ART.sectors[ART.sectors.length - 1];
      const reduce = await AccessibilityInfo.isReduceMotionEnabled().catch(() => false);
      const room = Math.max(0, sec.width / 2 - 6); // never stop on a divider
      const jitter = (Math.random() * 2 - 1) * room * 0.8;
      const targetMod = (((-sec.center + jitter) % 360) + 360) % 360;
      const from = current.current;
      const curMod = ((from % 360) + 360) % 360;
      const delta = (reduce ? 1 : 6) * 360 + ((targetMod - curMod + 360) % 360);
      const duration = reduce ? 900 : SPIN_MS;
      lamps.setSpinning(true);

      // Pointer ticks: follow the same curve on the JS side and kick the
      // pointer each time a divider passes under it.
      let raf = 0;
      if (!reduce) {
        const t0 = Date.now();
        let prev = from;
        const loop = () => {
          const p = Math.min(1, (Date.now() - t0) / duration);
          const now = from + delta * SPIN_EASE(p);
          const crossed = SEPARATORS.some(
            (a) => Math.floor((a + now) / 360) !== Math.floor((a + prev) / 360)
          );
          prev = now;
          if (crossed) {
            tick.setValue(1);
            Animated.timing(tick, {
              toValue: 0,
              duration: 140,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }).start();
          }
          if (p < 1) raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
      }

      await new Promise<void>((resolve) =>
        Animated.timing(rotation, {
          toValue: from + delta,
          duration,
          easing: SPIN_EASE,
          useNativeDriver: true,
        }).start(() => resolve())
      );
      cancelAnimationFrame(raf);
      current.current = from + delta;
      lamps.setSpinning(false);
    },
  }));

  const spin = rotation.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });
  const R = ART.discR * s;
  const box = (b: readonly number[]) => ({
    left: X(b[0]),
    top: Y(b[1]),
    width: (b[2] - b[0]) * s,
    height: (b[3] - b[1]) * s,
  });
  const bb = ART.buttonBox;
  const pb = ART.pointerBox;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Image
        source={BG}
        style={{
          position: 'absolute',
          left: X(ART.bg.x0),
          top: Y(-ART.bg.topExt),
          width: ART.bg.w * s,
          height: ART.bg.h * s,
        }}
        resizeMode="stretch"
      />

      {/* title sign: David's own lettering for this language (build.py cuts it) */}
      <Image
        source={TITLES[lang]}
        style={[styles.abs, box(ART.titleLayer)]}
        accessibilityRole="header"
        accessibilityLabel={`${title}. ${subtitle}`}
      />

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
          <Image source={DISCS[lang]} style={{ width: 2 * R, height: 2 * R }} />
          {!BAKED_LABELS && <DiscLabels size={2 * R} lang={lang} />}
        </Animated.View>
      </View>

      {/* lamps */}
      {ART.bulbs.map(([x, y], i) => (
        <Animated.View
          key={i}
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: X(x) - 26 * s,
            top: Y(y) - 26 * s,
            width: 52 * s,
            height: 52 * s,
            opacity: lamps.opacity(i),
          }}>
          <Svg width={52 * s} height={52 * s} viewBox="0 0 52 52">
            <Defs>
              <RadialGradient id="lamp" cx="0.5" cy="0.5" r="0.5">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
                <Stop offset="0.28" stopColor="#FFF6C8" stopOpacity="0.95" />
                <Stop offset="0.55" stopColor="#FFD54A" stopOpacity="0.45" />
                <Stop offset="1" stopColor="#FFB300" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx={26} cy={26} r={26} fill="url(#lamp)" />
          </Svg>
        </Animated.View>
      ))}

      <Image source={HUB} style={[styles.abs, box(ART.hubBox)]} />

      {/* pointer: swings from its top when a divider passes */}
      <Animated.Image
        source={POINTER}
        style={[
          styles.abs,
          box(pb),
          {
            transformOrigin: 'top',
            transform: [
              { rotate: tick.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-9deg'] }) },
            ],
          },
        ]}
      />

      {/* spin button */}
      <Pressable
        onPress={onPressButton}
        disabled={buttonDisabled}
        onPressIn={btn.onPressIn}
        onPressOut={btn.onPressOut}
        accessibilityRole="button"
        accessibilityState={{ disabled: buttonDisabled }}
        accessibilityLabel={[buttonTitle, buttonSub].filter(Boolean).join(', ')}
        style={[styles.abs, box(bb)]}>
        <Animated.View
          style={{
            width: (bb[2] - bb[0]) * s,
            height: (bb[3] - bb[1]) * s,
            transform: [{ scale: btn.scale }],
            opacity: buttonDisabled ? 0.85 : 1,
          }}>
          {/* explicit size: on Android an absoluteFill Image drew at the PNG's own
              size (618×193 dp) and covered the bottom of the screen */}
          <Image
            source={BUTTON}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: (bb[2] - bb[0]) * s,
              height: (bb[3] - bb[1]) * s,
            }}
            resizeMode="stretch"
          />
          <Svg
            style={StyleSheet.absoluteFill}
            width={(bb[2] - bb[0]) * s}
            height={(bb[3] - bb[1]) * s}
            viewBox={`0 0 ${bb[2] - bb[0]} ${bb[3] - bb[1]}`}>
            <ButtonLabel
              w={bb[2] - bb[0]}
              title={buttonTitle}
              sub={buttonSub}
              coin={!!buttonCoin}
            />
          </Svg>
          {buttonSub && buttonCoin && (
            <View
              style={{
                position: 'absolute',
                left: coinLeft(bb[2] - bb[0], buttonSub) * s,
                top: (1101 - bb[1]) * s,
              }}>
              <CoinStack size={56 * s} tone="gold" showFront={false} />
            </View>
          )}
          <Animated.View pointerEvents="none" style={btn.ringStyle} />
        </Animated.View>
        {freeSpins > 0 && (
          <View style={[styles.abs, { right: 22 * s, top: -8 * s }]}>
            <Svg width={58 * s} height={58 * s} viewBox="0 0 58 58">
              <Circle cx={29} cy={29} r={26} fill="#E5162A" stroke="#FFFFFF" strokeWidth={4} />
              <SvgText
                x={29}
                y={38}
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

/* ─────────────────────────────── lamps ─────────────────────────────────── */

/**
 * A running light round the rim, lamp by lamp in their real order: a bright
 * head with a short tail, the rest glowing softly. Slow at rest, fast while
 * the wheel spins.
 */
function useLamps(n: number) {
  const phase = useRef(new Animated.Value(0)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);

  const run = (msPerLamp: number) => {
    loopRef.current?.stop();
    phase.setValue(0);
    loopRef.current = Animated.loop(
      Animated.timing(phase, {
        toValue: n,
        duration: n * msPerLamp,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loopRef.current.start();
  };

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((r) => alive && !r && run(110))
      .catch(() => alive && run(110));
    return () => {
      alive = false;
      loopRef.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);

  const curves = useMemo(() => {
    const input: number[] = [];
    for (let x = 0; x <= n; x += 0.5) input.push(x);
    return Array.from({ length: n }, (_, i) =>
      phase.interpolate({
        inputRange: input,
        outputRange: input.map((x) => {
          // distance behind the head, wrapping round the ring
          const d = (((x - i) % n) + n) % n;
          if (d < 0.5) return 1;
          if (d < 3.5) return 1 - (d / 3.5) * 0.65;
          return 0.35;
        }),
      })
    );
  }, [n, phase]);

  return {
    opacity: (i: number) => curves[i],
    setSpinning: (on: boolean) => run(on ? 38 : 110),
  };
}

/* ─────────────────────────────── layers ────────────────────────────────── */

/** Wedge labels, one font for every language. */
function DiscLabels({ size, lang }: { size: number; lang: Lang }) {
  const D = ART.discR * 2;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${D} ${D}`} style={StyleSheet.absoluteFill}>
      {SECTORS.map((sec) => {
        const L = ART.labels[sec.id as keyof typeof ART.labels];
        if (!L) return null;
        const lines = sec.label[lang] ?? sec.label.ru;
        const words = lines.filter((l) => !/^\d+%$/.test(l));
        const maxChars = Math.max(...words.map((l) => l.length), 1);
        const lineH = L.h / L.lines;
        const fs = Math.min(lineH * 0.88, (L.w * 0.98) / (maxChars * 0.64));
        const cx = ART.discR + L.cx;
        const sizes = lines.map((l) => (/^\d+%$/.test(l) ? fs * 1.45 : fs));
        const total = sizes.reduce((a, b) => a + b * 1.04, 0);
        let y = ART.discR + L.cy - total / 2;
        const dark = sec.id === 'twa001' || sec.id === 'gift' || sec.id === 'empty';
        return (
          <G key={sec.id}>
            {lines.map((line, k) => {
              const f = sizes[k];
              y += f * 1.04;
              const big = /^\d+%$/.test(line);
              const fill = big ? '#FFE52E' : dark ? sec.ink : '#FFFFFF';
              const by = y - f * 0.2;
              return (
                <G key={k}>
                  {!dark && (
                    <SvgText
                      x={cx}
                      y={by + f * 0.07}
                      fontSize={f}
                      fontFamily={GAME_FONT}
                      textAnchor="middle"
                      fill="#000"
                      opacity={0.35}>
                      {line}
                    </SvgText>
                  )}
                  {!dark && (
                    <SvgText
                      x={cx}
                      y={by}
                      fontSize={f}
                      fontFamily={GAME_FONT}
                      textAnchor="middle"
                      fill="none"
                      stroke={big ? '#5A2A00' : 'rgba(20,10,50,0.55)'}
                      strokeWidth={f * 0.1}
                      strokeLinejoin="round">
                      {line}
                    </SvgText>
                  )}
                  <SvgText
                    x={cx}
                    y={by}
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

function ButtonLabel({
  w,
  title,
  sub,
  coin,
}: {
  w: number;
  title: string;
  sub?: string;
  coin: boolean;
}) {
  const t = title.toUpperCase();
  const fs = Math.min(66, (w * 0.62) / (t.length * 0.66));
  const ty = sub ? 1084 - ART.buttonBox[1] : 1124 - ART.buttonBox[1];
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
          x={w / 2 + (coin ? 30 : 0)}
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

/** Left edge of the coin icon so that [coin + gap + text] is centred. */
function coinLeft(w: number, sub: string) {
  const textW = sub.length * 44 * 0.6;
  return w / 2 + 30 - textW / 2 - 64;
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
});
