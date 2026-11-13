import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, AppState, Dimensions, Easing, StyleSheet, View } from 'react-native';
import { Plane } from 'lucide-react-native';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

/**
 * Faint planes drifting over the background (Alex, 11.11): each one flies
 * straight ahead along its own heading, leaves the screen and comes back from
 * the other side — no back-and-forth. Positions come from a fixed seed, so the
 * pattern is the same on every screen and nothing jumps on mount.
 */

let seed = 7;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

/** Lucide's plane points up-right (−45°); rotate the glyph by heading + 45. */
const GLYPH_OFFSET = 45;
const DIAG = Math.hypot(SCREEN_W, SCREEN_H);
/** Each plane's path: a straight line through its cell, long enough to start and end off screen. */
const PATH = DIAG + 120;

type PlaneSpec = {
  id: number;
  x: number;
  y: number;
  /** Heading in degrees: 0 = to the right, negative = upwards. */
  heading: number;
  scale: number;
  opacity: number;
  /** Seconds for the whole path. */
  duration: number;
  /** Glyph size in dp. */
  size: number;
  /** Where along the path it starts (0..1). */
  phase: number;
};

const makePlanes = (): PlaneSpec[] => {
  seed = 7;
  // Alex, 11.11: more planes and easier to see
  const cols = 4;
  const rows = 9;
  const cw = SCREEN_W / cols;
  const ch = SCREEN_H / rows;
  const out: PlaneSpec[] = [];
  let id = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const speed = 14 + rand() * 10; // px per second: calm background drift
      out.push({
        id: id++,
        x: c * cw + cw / 2 + (rand() - 0.5) * cw * 0.5,
        y: r * ch + ch / 2 + (rand() - 0.5) * ch * 0.5,
        heading: -38 + rand() * 30, // all fly to the right and a little up
        scale: 0.85 + rand() * 0.45,
        opacity: 0.17 + rand() * 0.1,
        duration: PATH / speed,
        phase: rand(),
        size: 24,
      });
    }
  }
  return out;
};

interface AirplaneBackgroundProps {
  color?: string;
  animated?: boolean;
  /** 'mockup': the dense, clearly visible pattern of David's home mockup. */
  pattern?: 'default' | 'mockup';
  /** Multiplies the planes' faint opacity (e.g. white planes on blue). */
  strength?: number;
}

export const AirplaneBackground: React.FC<AirplaneBackgroundProps> = ({
  color = '#0EA5E9',
  animated = true,
  pattern = 'default',
  strength = 1,
}) =>
  pattern === 'mockup' ? (
    <PlaneLattice animated={animated} />
  ) : (
    <FlyingPlanes color={color} animated={animated} strength={strength} />
  );

/** Faint planes, each on its own heading (every screen but home). */
function FlyingPlanes({
  color,
  animated,
  strength,
}: {
  color: string;
  animated: boolean;
  strength: number;
}) {
  const planes = useRef(makePlanes()).current;
  const progress = useRef(planes.map((p) => new Animated.Value(p.phase))).current;

  useEffect(() => {
    if (!animated) return;
    let alive = true;
    const running: Animated.CompositeAnimation[] = [];
    const fly = (i: number, from: number) => {
      if (!alive) return;
      const p = planes[i];
      progress[i].setValue(from);
      const a = Animated.timing(progress[i], {
        toValue: 1,
        duration: (1 - from) * p.duration * 1000,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false, // endless: must not hold up InteractionManager
      });
      running[i] = a;
      // off screen at both ends, so the restart from 0 is never seen
      a.start(({ finished }) => finished && fly(i, 0));
    };
    let reduce = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((r) => {
        reduce = r;
        if (!reduce) planes.forEach((p, i) => fly(i, p.phase));
      })
      .catch(() => planes.forEach((p, i) => fly(i, p.phase)));
    // back from background: carry on from where each plane is, in case the
    // OS interrupted a flight (that ends its chain)
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active' || reduce) return;
      planes.forEach((_, i) => {
        running[i]?.stop();
        progress[i].stopAnimation((v) => fly(i, v >= 1 ? 0 : v));
      });
    });
    return () => {
      alive = false;
      sub.remove();
      running.forEach((a) => a?.stop());
    };
  }, [animated, planes, progress]);

  return (
    <View style={styles.container} pointerEvents="none">
      {planes.map((p, i) => {
        const t = (p.heading * Math.PI) / 180;
        const dx = Math.cos(t) * PATH;
        const dy = Math.sin(t) * PATH;
        return (
          <Animated.View
            key={p.id}
            style={[
              styles.airplane,
              {
                left: p.x - p.size / 2,
                top: p.y - p.size / 2,
                opacity: Math.min(1, p.opacity * strength),
                transform: [
                  {
                    translateX: progress[i].interpolate({
                      inputRange: [0, 1],
                      outputRange: [-dx / 2, dx / 2],
                    }),
                  },
                  {
                    translateY: progress[i].interpolate({
                      inputRange: [0, 1],
                      outputRange: [-dy / 2, dy / 2],
                    }),
                  },
                  { rotate: `${p.heading + GLYPH_OFFSET}deg` },
                  { scale: p.scale },
                ],
              },
            ]}>
            <Plane size={24} color={color} strokeWidth={1.5} />
          </Animated.View>
        );
      })}
    </View>
  );
}

/**
 * David 12.11 (home): the planes of his mockup stand in a regular,
 * symmetric pattern - five a row, every other row shifted by half a step,
 * all the same size and nose up-right, a clear sky-blue outline with a white
 * body; the whole lattice drifts up-right, one step per loop.
 */
const COLS = 5;
const STEP_X = SCREEN_W / COLS; // ~78 dp, the mockup's 81
const STEP_Y = 44; // the mockup's row pitch
const GLYPH = 23; // the mockup's plane: ~20.6 dp of drawing

const LATTICE = (() => {
  const out: { key: string; x: number; y: number }[] = [];
  // a spare row/column on each side: half planes at the edges, like the mockup
  const rows = Math.ceil(SCREEN_H / STEP_Y) + 3;
  for (let r = -1; r < rows; r++) {
    const odd = ((r % 2) + 2) % 2 === 1;
    // even rows: centred columns; odd rows: half a step over (symmetric too)
    for (let c = -1; c <= COLS + 1; c++) {
      const x = c * STEP_X + (odd ? 0 : STEP_X / 2);
      out.push({ key: `${r}:${c}`, x, y: r * STEP_Y + STEP_Y / 2 });
    }
  }
  return out;
})();

// Alex 12.11: a touch fainter. David 12.11 (evening): «самолётики должны
// летать на каждой странице, и на главной» - so the lattice drifts again,
// slowly and as one piece, which keeps it symmetric at every moment.
const LATTICE_OPACITY = 0.7;
const LOOP_S = 9; // one lattice step

function PlaneLattice({ animated }: { animated: boolean }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!animated) return;
    // The loop is restarted by hand at the end of every step, not with
    // Animated.loop: a native-driven Animated.loop plays only once where there
    // is no native driver (the web demo) and froze after 9 s (Alex, 13.11).
    // The same chain also resumes after the app comes back from background.
    let alive = true;
    let reduce = false;
    let running: Animated.CompositeAnimation | undefined;
    const step = () => {
      if (!alive || reduce) return;
      t.setValue(0);
      running = Animated.timing(t, {
        toValue: 1,
        duration: LOOP_S * 1000,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false, // endless: must not hold up InteractionManager
      });
      // the end of a step is the start of the next one: the lattice is the
      // same after a full step, so the jump back to 0 is invisible
      running.start(({ finished }) => finished && step());
    };
    const restart = () => {
      running?.stop();
      step();
    };
    AccessibilityInfo.isReduceMotionEnabled()
      .then((r) => {
        reduce = r;
        step();
      })
      .catch(step);
    // an interrupted step (app sent to background) would end the chain
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') restart();
    });
    return () => {
      alive = false;
      running?.stop();
      sub.remove();
    };
  }, [animated, t]);
  // moving by (half a column, one row) maps the brick lattice onto itself,
  // so the loop restarts without a jump
  const translateX = t.interpolate({ inputRange: [0, 1], outputRange: [0, STEP_X / 2] });
  const translateY = t.interpolate({ inputRange: [0, 1], outputRange: [0, -STEP_Y] });
  return (
    <View style={[styles.container, { opacity: LATTICE_OPACITY }]} pointerEvents="none">
      <Animated.View
        style={[StyleSheet.absoluteFill, { transform: [{ translateX }, { translateY }] }]}>
        {LATTICE.map((p) => (
          <View
            key={p.key}
            style={[styles.airplane, { left: p.x - GLYPH / 2, top: p.y - GLYPH / 2 }]}>
            <Plane size={GLYPH} color="#7FBCDD" fill="#FFFFFF" strokeWidth={1.3} />
          </View>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
    overflow: 'hidden',
  },
  airplane: {
    position: 'absolute',
  },
});
