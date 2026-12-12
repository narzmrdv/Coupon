import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { GAME_FONT, GAME_FONT_BOLD } from '@/shared/ui/fonts';
import { SECTORS, type Lang, type SectorId } from '../model/sectors';
import { WHEEL_COPY } from '../model/copy';
import type { WheelApi, Winner } from '../api/wheelApi';
import { TILES } from './PrizeTile';
import { DEMO_WINNERS, DEMO_WINNERS_ON } from '../model/demoWinners';

/** Below this many real wins, prize lines are mixed into the feed. */
const FEW_WINS = 8;
/** Prizes to advertise while the feed is thin, most exciting first. */
const SHOWCASE: SectorId[] = ['hotel7', 'twa5', 'excursion', 'tour3', 'twa1', 'free_spin'];

type Item =
  { kind: 'win'; sectorId: SectorId; win: Winner } | { kind: 'prize'; sectorId: SectorId };

/** Real wins, with a "can win" line after each one while there are few. */
function withPrizes(wins: Winner[]): Item[] {
  const real: Item[] = wins.map((w) => ({ kind: 'win', sectorId: w.sectorId, win: w }));
  if (wins.length >= FEW_WINS) return real;
  const out: Item[] = [];
  const n = Math.max(real.length, SHOWCASE.length);
  for (let k = 0; k < n; k++) {
    if (k < real.length) out.push(real[k]);
    if (k < SHOWCASE.length) out.push({ kind: 'prize', sectorId: SHOWCASE[k] });
  }
  return out;
}

const ROTATE_MS = 3200;
const REFRESH_MS = 20_000;
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

type Props = {
  api: WheelApi;
  lang: Lang;
  /** Small one-liner for the home-screen wheel card. */
  compact?: boolean;
  /** Change it (e.g. after a spin) to refetch right away. */
  refreshKey?: number;
};

/**
 * "Сейчас выигрывают" — David's idea: show other players' wins so people
 * want to spin. Only REAL wins from the server (empty spins excluded). While
 * there are few of them (fresh launch), "Можно выиграть: <prize>" lines are
 * mixed in, so the feed is never empty and never invents a winner.
 * One line at a time, the next slides up from below every 3.2s.
 */
export function WinnersTicker({ api, lang, compact, refreshKey }: Props) {
  const t = WHEEL_COPY[lang];
  const [wins, setWins] = useState<Winner[]>([]);
  const [i, setI] = useState(0);
  const anim = useRef(new Animated.Value(1)).current;
  const reduce = useRef(false);

  const load = useCallback(async () => {
    try {
      const w = (await api.getWinners()).filter((x) => x.sectorId !== 'empty');
      // test builds only (see demoWinners.ts): real wins first, then the list
      setWins(DEMO_WINNERS_ON ? [...w, ...DEMO_WINNERS] : w);
    } catch {
      if (DEMO_WINNERS_ON) setWins(DEMO_WINNERS);
      // feed is decorative — failure just hides it
    }
  }, [api]);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => (reduce.current = v))
      .catch(() => {});
  }, []);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), REFRESH_MS);
    return () => clearInterval(id);
  }, [load, refreshKey]);

  const list = useMemo(() => withPrizes(wins), [wins]);

  useEffect(() => {
    if (list.length < 2) return;
    const id = setInterval(() => {
      if (reduce.current) {
        setI((v) => (v + 1) % list.length);
        return;
      }
      Animated.timing(anim, {
        toValue: 0,
        duration: 160,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }).start(() => {
        setI((v) => (v + 1) % list.length);
        Animated.timing(anim, {
          toValue: 1,
          duration: 280,
          easing: EASE_OUT,
          useNativeDriver: true,
        }).start();
      });
    }, ROTATE_MS);
    return () => clearInterval(id);
  }, [list.length, anim]);

  if (!list.length) return null;
  const item = list[i % list.length];
  const sector = SECTORS.find((x) => x.id === item.sectorId);
  if (!sector) return null;
  const amount = item.kind === 'win' ? item.win.amount : undefined;
  const prize = sector.kind === 'twa' ? `${amount ?? sector.amount} TWA` : sector.title[lang];
  const who = item.kind === 'win' ? item.win.name : `${t.canWin}:`;

  const line = (
    <Animated.View
      style={[
        styles.row,
        {
          opacity: anim,
          transform: [
            { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) },
          ],
        },
      ]}
      accessibilityLiveRegion="polite">
      <Image source={TILES[sector.id]} style={compact ? styles.thumbSm : styles.thumb} />
      <Text style={[styles.name, compact && styles.nameSm]} numberOfLines={1}>
        {who}
      </Text>
      {item.kind === 'win' && <Text style={[styles.dash, compact && styles.nameSm]}>—</Text>}
      <Text style={[styles.prize, compact && styles.prizeSm]} numberOfLines={1}>
        {prize}
      </Text>
    </Animated.View>
  );

  if (compact) return <View style={styles.compact}>{line}</View>;
  return (
    <View style={styles.card}>
      <View style={styles.titleRow}>
        <View style={styles.liveDot} />
        <Text style={styles.title}>{t.winnersTitle}</Text>
      </View>
      {line}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(6, 26, 64, 0.72)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 213, 74, 0.55)',
    gap: 6,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#4ADE80' },
  title: {
    fontFamily: GAME_FONT_BOLD,
    fontSize: 12,
    letterSpacing: 0.4,
    color: 'rgba(255,255,255,0.7)',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  thumb: { width: 30, height: 30, borderRadius: 9, borderWidth: 1.5, borderColor: '#F7C531' },
  thumbSm: { width: 22, height: 22, borderRadius: 7, borderWidth: 1, borderColor: '#F7C531' },
  name: { flexShrink: 1, fontFamily: GAME_FONT_BOLD, fontSize: 15, color: '#FFFFFF' },
  nameSm: { fontSize: 12 },
  dash: { fontFamily: GAME_FONT_BOLD, fontSize: 15, color: 'rgba(255,255,255,0.5)' },
  prize: { flexShrink: 1, fontFamily: GAME_FONT, fontSize: 15, color: '#FFD84A' },
  prizeSm: { fontSize: 12 },
  compact: {
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingLeft: 4,
    paddingRight: 12,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: 'rgba(20, 8, 60, 0.45)',
  },
});
