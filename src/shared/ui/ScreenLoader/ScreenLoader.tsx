import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  InteractionManager,
  StyleSheet,
  View,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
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

function PlaneSpinner() {
  const spin = useRef(new Animated.Value(0)).current;
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let reduce = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((r) => (reduce = r))
      .catch(() => {});
    const a = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 1400,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    const b = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bob, {
          toValue: 0,
          duration: 700,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    if (!reduce) {
      a.start();
      b.start();
    }
    return () => {
      a.stop();
      b.stop();
    };
  }, [spin, bob]);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const scale = bob.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.06] });
  return (
    <View style={styles.spinner}>
      {/* dotted flight path */}
      <Svg width={96} height={96} viewBox="0 0 96 96" style={StyleSheet.absoluteFill}>
        <Circle
          cx={48}
          cy={48}
          r={34}
          stroke="#BAE6FD"
          strokeWidth={2.5}
          strokeDasharray="2 7"
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
      {/* the plane flies round the circle, nose forward */}
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate }] }]}>
        <Animated.View style={[styles.planeSlot, { transform: [{ scale }] }]}>
          <Svg width={30} height={30} viewBox="0 0 24 24">
            {/* glyph points up-right; turn it to face along the circle (clockwise) */}
            <Path d={PLANE_PATH} fill="#0EA5E9" transform="rotate(45 12 12)" />
          </Svg>
        </Animated.View>
      </Animated.View>
      <View style={styles.dot} />
    </View>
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
    backgroundColor: '#F0F8FF',
  },
  spinner: { width: 96, height: 96, alignItems: 'center', justifyContent: 'center' },
  planeSlot: { position: 'absolute', top: 14 - 15 + 0, left: 48 - 15 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#0EA5E9', opacity: 0.35 },
});
