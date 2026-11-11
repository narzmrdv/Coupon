import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  InteractionManager,
  StyleSheet,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { PLANE_PATH } from '@/shared/ui/three-d';

/**
 * Screens no longer build up in front of the user (Alex, 11.11): a plane
 * circles over a calm backdrop while the screen lays out, decodes its images
 * and loads its data underneath; then the cover fades away at once.
 *
 * A screen that loads data calls useScreenBusy(loading). Without it the cover
 * waits for the navigation transition and the first frames, never longer than
 * MAX_MS, and stays at least MIN_MS so it never just flickers.
 */
const MIN_MS = 450;
const MAX_MS = 6000;
const FADE_MS = 260;

const BusyContext = createContext<(key: string, busy: boolean) => void>(() => {});

/** Keep the loader up while `busy` is true (e.g. the screen's first fetch). */
export function useScreenBusy(busy: boolean) {
  const set = useContext(BusyContext);
  const key = useRef(Math.random().toString(36).slice(2)).current;
  useEffect(() => {
    set(key, busy);
    return () => set(key, false);
  }, [busy, key, set]);
}

const loop = (v: Animated.Value, ms: number, delay = 0) =>
  Animated.loop(
    Animated.sequence([
      Animated.delay(delay),
      Animated.timing(v, {
        toValue: 1,
        duration: ms,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      }),
    ])
  );

const swing = (v: Animated.Value, ms: number) =>
  Animated.loop(
    Animated.sequence([
      Animated.timing(v, {
        toValue: 1,
        duration: ms,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
        isInteraction: false,
      }),
      Animated.timing(v, {
        toValue: 0,
        duration: ms,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
        isInteraction: false,
      }),
    ])
  );

function Cloud({ w }: { w: number }) {
  return (
    <Svg width={w} height={w * 0.5} viewBox="0 0 100 50">
      <Path
        d="M18 44 Q4 44 6 33 Q8 22 22 25 Q24 10 40 10 Q54 10 58 22 Q64 14 74 18 Q86 22 84 32 Q96 33 94 40 Q92 46 82 44 Z"
        fill="#FFFFFF"
      />
    </Svg>
  );
}

const TRAIL = 7;

/**
 * Loading scene: a plane cruising through a soft sky. It bobs and banks a
 * little, a trail of puffs streams out behind it and clouds drift past at
 * three depths, so the screen reads as "flying", not "waiting".
 */
function PlaneSpinner() {
  const bob = useRef(new Animated.Value(0)).current;
  const near = useRef(new Animated.Value(0)).current;
  const mid = useRef(new Animated.Value(0)).current;
  const far = useRef(new Animated.Value(0)).current;
  const puffs = useRef(Array.from({ length: TRAIL }, () => new Animated.Value(0))).current;
  const appear = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anims = [
      swing(bob, 900),
      loop(near, 2600),
      loop(mid, 4200),
      loop(far, 7000),
      ...puffs.map((p, i) => loop(p, 1100, (i * 1100) / TRAIL)),
    ];
    let reduce = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((r) => {
        reduce = r;
        if (!reduce) anims.forEach((a) => a.start());
      })
      .catch(() => anims.forEach((a) => a.start()));
    Animated.timing(appear, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    return () => anims.forEach((a) => a.stop());
  }, [bob, near, mid, far, puffs, appear]);

  const drift = (v: Animated.Value, span: number) =>
    v.interpolate({ inputRange: [0, 1], outputRange: [span / 2, -span / 2] });
  const y = bob.interpolate({ inputRange: [0, 1], outputRange: [-6, 6] });
  const tilt = bob.interpolate({ inputRange: [0, 1], outputRange: ['-4deg', '3deg'] });

  return (
    <Animated.View style={[styles.scene, { opacity: appear }]}>
      {/* clouds: far ones small and slow, near ones big and quick */}
      <Animated.View
        style={[
          styles.cloud,
          { top: 30, opacity: 0.55, transform: [{ translateX: drift(far, 340) }] },
        ]}>
        <Cloud w={70} />
      </Animated.View>
      <Animated.View
        style={[
          styles.cloud,
          { top: 150, opacity: 0.75, transform: [{ translateX: drift(mid, 380) }] },
        ]}>
        <Cloud w={96} />
      </Animated.View>
      <Animated.View
        style={[
          styles.cloud,
          { top: 64, opacity: 0.9, transform: [{ translateX: drift(near, 440) }] },
        ]}>
        <Cloud w={130} />
      </Animated.View>

      {/* plane with its trail */}
      <Animated.View style={[styles.flight, { transform: [{ translateY: y }, { rotate: tilt }] }]}>
        {puffs.map((p, i) => (
          <Animated.View
            key={i}
            style={[
              styles.puff,
              {
                opacity: p.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.9, 0] }),
                transform: [
                  { translateX: p.interpolate({ inputRange: [0, 1], outputRange: [0, -92] }) },
                  { scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.4] }) },
                ],
              },
            ]}
          />
        ))}
        <View style={styles.planeBody}>
          <Svg width={46} height={46} viewBox="0 0 24 24">
            {/* the glyph points up-right; turn it to fly to the right */}
            <Path d={PLANE_PATH} fill="#0EA5E9" transform="rotate(45 12 12)" />
          </Svg>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

/** Wraps a screen: renders it underneath and covers it until it is ready. */
export function ScreenLoader({ children }: { children: React.ReactNode }) {
  const busy = useRef(new Map<string, boolean>()).current;
  const [anyBusy, setAnyBusy] = useState(false);
  const [settled, setSettled] = useState(false);
  const [minDone, setMinDone] = useState(false);
  const [gone, setGone] = useState(false);
  const fade = useRef(new Animated.Value(1)).current;

  const setBusy = useCallback(
    (key: string, b: boolean) => {
      if (b) busy.set(key, true);
      else busy.delete(key);
      setAnyBusy(busy.size > 0);
    },
    [busy]
  );

  useEffect(() => {
    const t1 = setTimeout(() => setMinDone(true), MIN_MS);
    const t2 = setTimeout(() => {
      setSettled(true);
      setAnyBusy(false); // never hold the screen hostage
      busy.clear();
    }, MAX_MS);
    // after the push animation and two more frames: layout and images are in.
    // Looping animations (background planes, wheel lamps) count as
    // "interactions" and may never end, so a short timer settles it as well.
    const settle = () => requestAnimationFrame(() => requestAnimationFrame(() => setSettled(true)));
    const task = InteractionManager.runAfterInteractions(settle);
    const t3 = setTimeout(settle, 700);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      task.cancel();
    };
  }, [busy]);

  const ready = settled && minDone && !anyBusy;
  useEffect(() => {
    if (!ready || gone) return;
    Animated.timing(fade, {
      toValue: 0,
      duration: FADE_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(() => setGone(true));
  }, [ready, gone, fade]);

  return (
    <BusyContext.Provider value={setBusy}>
      <View style={styles.fill}>
        {children}
        {!gone && (
          <Animated.View
            style={[styles.cover, { opacity: fade }]}
            pointerEvents={ready ? 'none' : 'auto'}
            accessibilityLabel="Loading"
            accessibilityRole="progressbar">
            <LinearGradient
              colors={['#C9E6FF', '#E6F3FF', '#F7FBFF']}
              style={StyleSheet.absoluteFill}
            />
            <PlaneSpinner />
          </Animated.View>
        )}
      </View>
    </BusyContext.Provider>
  );
}

export function withScreenLoader<P extends object>(Component: React.ComponentType<P>) {
  const Wrapped: React.FC<P> = (props) => (
    <ScreenLoader>
      <Component {...props} />
    </ScreenLoader>
  );
  Wrapped.displayName = `WithScreenLoader(${Component.displayName ?? Component.name ?? 'Screen'})`;
  return Wrapped;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  cover: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DCEEFF',
  },
  scene: {
    width: 280,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cloud: { position: 'absolute', left: 140 - 60 },
  flight: { width: 120, height: 60, alignItems: 'center', justifyContent: 'center' },
  planeBody: { position: 'absolute', right: 26 },
  puff: {
    position: 'absolute',
    right: 60,
    top: 26,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
});
