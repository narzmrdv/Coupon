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
 * Screens never build up in front of the user, and the loader only shows
 * when there is something to wait for (Alex, 11.11):
 *
 *  - the screen renders hidden under a plain cover of its own background and
 *    is revealed in one soft fade once it has laid out (two frames after the
 *    push animation), so nothing pops in piece by piece;
 *  - the plane spinner appears only if that takes longer than SPINNER_DELAY
 *    (first visit with a slow fetch); a quick screen never shows it;
 *  - a screen already opened in this session is revealed as soon as it lays
 *    out, without waiting for its data again.
 */
const SPINNER_DELAY = 300;
const MIN_SPINNER_MS = 450;
const MAX_MS = 6000;
const FADE_MS = 180;
const visited = new Set<string>();

const BusyContext = createContext<(key: string, busy: boolean) => void>(() => {});

/** Keep the cover up while `busy` is true (e.g. the screen's first fetch). */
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

/** Wraps a screen: renders it underneath and reveals it whole when ready. */
export function ScreenLoader({
  children,
  id,
  background = '#F4F9FF',
}: {
  children: React.ReactNode;
  /** Screen name: a screen seen before in this session skips the data wait. */
  id?: string;
  background?: string;
}) {
  const seen = !!id && visited.has(id);
  const busy = useRef(new Map<string, boolean>()).current;
  const [anyBusy, setAnyBusy] = useState(false);
  const [settled, setSettled] = useState(false);
  const [spinner, setSpinner] = useState(false);
  const [minDone, setMinDone] = useState(true);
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
    // Looping animations (background planes, wheel lamps) count as
    // "interactions" and may never end, so a short timer settles it as well.
    const settle = () => requestAnimationFrame(() => requestAnimationFrame(() => setSettled(true)));
    // a screen seen before only needs its first layout; a new one also waits
    // for the push animation (or 250 ms: endless loops count as interactions)
    const task = seen ? { cancel() {} } : InteractionManager.runAfterInteractions(settle);
    if (seen) settle();
    const t1 = setTimeout(settle, seen ? 120 : 250);
    const t2 = setTimeout(() => {
      busy.clear();
      setAnyBusy(false);
      setSettled(true);
    }, MAX_MS);
    const t3 = seen
      ? undefined
      : setTimeout(() => {
          setSpinner(true);
          setMinDone(false);
          setTimeout(() => setMinDone(true), MIN_SPINNER_MS);
        }, SPINNER_DELAY);
    return () => {
      task.cancel();
      clearTimeout(t1);
      clearTimeout(t2);
      if (t3) clearTimeout(t3);
    };
  }, [busy, seen]);

  const ready = settled && minDone && (seen || !anyBusy);
  useEffect(() => {
    if (!ready || gone) return;
    if (id) visited.add(id);
    Animated.timing(fade, {
      toValue: 0,
      duration: FADE_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(() => setGone(true));
  }, [ready, gone, fade, id]);

  return (
    <BusyContext.Provider value={setBusy}>
      <View style={styles.fill}>
        {children}
        {!gone && (
          <Animated.View
            style={[styles.cover, { backgroundColor: background, opacity: fade }]}
            pointerEvents={ready ? 'none' : 'auto'}
            accessibilityLabel="Loading"
            accessibilityRole="progressbar">
            {spinner && !ready && <PlaneSpinner />}
          </Animated.View>
        )}
      </View>
    </BusyContext.Provider>
  );
}

export function withScreenLoader<P extends object>(Component: React.ComponentType<P>, id?: string) {
  const name = id ?? Component.displayName ?? Component.name ?? 'Screen';
  const Wrapped: React.FC<P> = (props) => (
    <ScreenLoader id={name}>
      <Component {...props} />
    </ScreenLoader>
  );
  Wrapped.displayName = `WithScreenLoader(${name})`;
  return Wrapped;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  cover: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinner: { width: 96, height: 96, alignItems: 'center', justifyContent: 'center' },
  planeSlot: { position: 'absolute', top: 14 - 15 + 0, left: 48 - 15 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#0EA5E9', opacity: 0.35 },
});
