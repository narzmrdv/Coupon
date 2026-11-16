import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AirplaneBackground } from '@/shared/ui/AirplaneBackground';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient as SvgGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { ChevronLeft, Info } from 'lucide-react-native';
import { CoinStackShapes } from '@/shared/ui/three-d';
import { PulsePressable } from '@/shared/ui/PressPulse';
import { wp, hp, fontSize } from '@/shared/lib/responsive';
import type { TopApi, TopBoard, TopPeriod, TopRow } from '../api/topApi';
import { useScreenBusy } from '@/shared/ui/ScreenLoader/ScreenLoader';

export type TopLang = 'ru' | 'en' | 'uk';

const COPY: Record<
  TopLang,
  {
    title: string;
    month: string;
    all: string;
    you: string;
    yourPlace: string;
    notYet: string;
    emptyTitle: string;
    emptyText: string;
    spin: string;
    retry: string;
    error: string;
    info: string;
    free: string;
  }
> = {
  ru: {
    title: 'Топ игроков',
    month: 'Этот месяц',
    all: 'Всё время',
    you: 'Вы',
    yourPlace: 'Ваше место',
    notYet: 'Выиграйте TWA на колесе, чтобы попасть в рейтинг',
    emptyTitle: 'Пока никто не выиграл',
    emptyText: 'Крутите колесо удачи и станьте первым в топе!',
    spin: 'Крутить колесо',
    retry: 'Повторить',
    error: 'Не удалось загрузить рейтинг',
    info: 'Рейтинг считает, сколько TWA игрок выиграл на колесе удачи. Имена скрыты: видно только имя и первую букву фамилии.',
    free: 'Свободно',
  },
  en: {
    title: 'Top players',
    month: 'This month',
    all: 'All time',
    you: 'You',
    yourPlace: 'Your place',
    notYet: 'Win TWA on the wheel to get into the ranking',
    emptyTitle: 'No winners yet',
    emptyText: 'Spin the wheel of fortune and be the first on the board!',
    spin: 'Spin the wheel',
    retry: 'Retry',
    error: 'Could not load the ranking',
    info: 'The ranking counts how much TWA a player has won on the wheel of fortune. Names are masked: only the first name and an initial are shown.',
    free: 'Open',
  },
  uk: {
    title: 'Топ гравців',
    month: 'Цей місяць',
    all: 'Весь час',
    you: 'Ви',
    yourPlace: 'Ваше місце',
    notYet: 'Виграйте TWA на колесі, щоб потрапити в рейтинг',
    emptyTitle: 'Поки ніхто не виграв',
    emptyText: 'Крутіть колесо удачі та станьте першим у топі!',
    spin: 'Крутити колесо',
    retry: 'Повторити',
    error: 'Не вдалося завантажити рейтинг',
    info: 'Рейтинг рахує, скільки TWA гравець виграв на колесі удачі. Імена приховані: видно лише імʼя та першу літеру прізвища.',
    free: 'Вільно',
  },
};

export function formatTwa(n: number, lang: TopLang) {
  const s = n.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${s} TWA`;
}

/* ─────────────────────────────── bits ──────────────────────────────────── */

const AVATAR_COLORS: [string, string][] = [
  ['#FF9A8B', '#FF6A88'],
  ['#7FD3FF', '#2F7BFF'],
  ['#A78BFA', '#6D28D9'],
  ['#6EE7B7', '#059669'],
  ['#FCD34D', '#F59E0B'],
  ['#F9A8D4', '#DB2777'],
  ['#93C5FD', '#4F46E5'],
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Letter avatar — players have no public photos; the caller sees their own. */
function Avatar({ name, size, uri }: { name: string; size: number; uri?: string | null }) {
  if (uri) {
    return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} />;
  }
  const [a, b] = AVATAR_COLORS[hash(name) % AVATAR_COLORS.length];
  const letter = (name.trim()[0] ?? '?').toUpperCase();
  return (
    <LinearGradient
      colors={[a, b]}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 1 }}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Text style={[styles.avatarLetter, { fontSize: size * 0.44 }]}>{letter}</Text>
    </LinearGradient>
  );
}

function Coins({ size = 22 }: { size?: number }) {
  return (
    <Svg width={size} height={(size * 52) / 64} viewBox="4 6 56 44">
      <CoinStackShapes tone="gold" idPrefix="tpc" />
    </Svg>
  );
}

function Crown({ size = 30 }: { size?: number }) {
  return (
    <Svg width={size} height={(size * 26) / 34} viewBox="0 0 34 26">
      <Defs>
        <SvgGradient id="crG" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFF0A0" />
          <Stop offset="0.55" stopColor="#FFC21A" />
          <Stop offset="1" stopColor="#E08A00" />
        </SvgGradient>
      </Defs>
      <Path
        d="M3 9 L9.5 15 L17 3 L24.5 15 L31 9 L28.5 22 H5.5 Z"
        fill="url(#crG)"
        stroke="#B86E00"
        strokeWidth={1}
        strokeLinejoin="round"
      />
      <Path d="M5.5 22 H28.5 V24.5 H5.5 Z" fill="#E08A00" />
      <G fill="#FFFFFF">
        <Ellipse cx={17} cy={3} rx={2.2} ry={2.2} />
        <Ellipse cx={3} cy={9} rx={2} ry={2} />
        <Ellipse cx={31} cy={9} rx={2} ry={2} />
      </G>
    </Svg>
  );
}

const MEDALS = {
  1: {
    ring: ['#FFF1A6', '#F5B400'],
    badge: ['#FFE16B', '#F09A00'],
    block: ['#FFE58A', '#FFC21A', '#F2A100'],
    ink: '#4A2A00',
  },
  2: {
    ring: ['#FFFFFF', '#AFC3E8'],
    badge: ['#F3F6FF', '#9DB0D8'],
    block: ['#E9EEFF', '#BCC8F2', '#98A8E0'],
    ink: '#24305E',
  },
  3: {
    ring: ['#FFD2B0', '#E07A3A'],
    badge: ['#FFB27A', '#D9622A'],
    block: ['#FFD3B8', '#F3A57A', '#D9784A'],
    ink: '#4D2008',
  },
} as const;

/** Warm glow and a few sparkles behind the winner, as in David's mockup. */
function Glow({ size }: { size: number }) {
  const star = (x: number, y: number, r: number, k: string) => (
    <Path
      key={k}
      d={`M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z`}
      fill="#FFF3B0"
    />
  );
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" pointerEvents="none">
      <Defs>
        <RadialGradient id="tpGlow" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#FFE680" stopOpacity={0.75} />
          <Stop offset="0.45" stopColor="#FFC21A" stopOpacity={0.28} />
          <Stop offset="1" stopColor="#FFC21A" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={50} cy={50} r={50} fill="url(#tpGlow)" />
      {star(14, 30, 4.5, 'a')}
      {star(88, 22, 3.5, 'b')}
      {star(92, 58, 2.6, 'c')}
      {star(8, 64, 2.4, 'd')}
    </Svg>
  );
}

function PodiumSpot({
  row,
  place,
  lang,
  avatarUri,
}: {
  row?: TopRow;
  place: 1 | 2 | 3;
  lang: TopLang;
  avatarUri?: string | null;
}) {
  const m = MEDALS[place];
  const first = place === 1;
  const av = first ? wp(84) : wp(66);
  const blockH = first ? hp(104) : hp(80);
  return (
    <View style={[styles.spot, first && styles.spotFirst]}>
      {first && (
        <View style={styles.glow} pointerEvents="none">
          <Glow size={wp(230)} />
        </View>
      )}
      {first && (
        <View style={styles.crown}>
          <Crown size={wp(40)} />
        </View>
      )}
      <LinearGradient colors={[...m.ring]} style={[styles.ring, { borderRadius: av }]}>
        {row ? (
          <Avatar name={row.name} size={av} uri={row.me ? avatarUri : null} />
        ) : (
          <View style={[styles.emptyAvatar, { width: av, height: av, borderRadius: av / 2 }]} />
        )}
      </LinearGradient>
      <LinearGradient colors={[...m.badge]} style={styles.badge}>
        <Text style={[styles.badgeText, { color: m.ink }]}>{place}</Text>
      </LinearGradient>
      <LinearGradient
        colors={[...m.block]}
        style={[styles.block, { height: blockH }, first && styles.blockFirst]}>
        <View style={styles.blockTop} />
        <Text style={[styles.spotName, { color: m.ink }]} numberOfLines={1} adjustsFontSizeToFit>
          {row ? (row.me ? `${row.name} · ${COPY[lang].you}` : row.name) : COPY[lang].free}
        </Text>
        {row && (
          <View style={styles.spotPill}>
            <Coins size={wp(22)} />
            <Text style={styles.spotAmount} numberOfLines={1} adjustsFontSizeToFit>
              {formatTwa(row.total, lang)}
            </Text>
          </View>
        )}
      </LinearGradient>
    </View>
  );
}

function ListRow({
  row,
  lang,
  avatarUri,
}: {
  row: TopRow;
  lang: TopLang;
  avatarUri?: string | null;
}) {
  return (
    <View style={[styles.row, row.me && styles.rowMe]}>
      <View style={styles.place}>
        <Text style={styles.placeText}>{row.place}</Text>
      </View>
      <Avatar name={row.name} size={wp(40)} uri={row.me ? avatarUri : null} />
      <Text style={styles.rowName} numberOfLines={1}>
        {row.name}
        {row.me ? <Text style={styles.rowYou}>{`  ${COPY[lang].you}`}</Text> : null}
      </Text>
      <View style={styles.amountPill}>
        <Coins size={wp(24)} />
        <Text style={styles.amountText} numberOfLines={1}>
          {formatTwa(row.total, lang)}
        </Text>
      </View>
    </View>
  );
}

/* ─────────────────────────────── screen ────────────────────────────────── */

export function TopPlayersView({
  api,
  lang,
  avatarUri,
  onBack,
  onSpin,
}: {
  api: TopApi;
  lang: TopLang;
  /** The caller's own photo (kept on the device), shown on their row. */
  avatarUri?: string | null;
  onBack: () => void;
  onSpin: () => void;
}) {
  // the "you" bar and the list end stay above Android's nav bar (edge-to-edge)
  const insets = useSafeAreaInsets();
  const c = COPY[lang];
  const [period, setPeriod] = useState<TopPeriod>('month');
  const [board, setBoard] = useState<TopBoard | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  useScreenBusy(state === 'loading' && !board);
  const [info, setInfo] = useState(false);
  const appear = useRef(new Animated.Value(0)).current;

  const load = useCallback(
    async (p: TopPeriod) => {
      setState('loading');
      try {
        const b = await api.getTop(p);
        setBoard(b);
        setState('ok');
        appear.setValue(0);
        Animated.timing(appear, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start();
      } catch {
        setState('error');
      }
    },
    [api, appear]
  );

  useEffect(() => {
    void load(period);
  }, [load, period]);

  const top = board?.top ?? [];
  const rest = top.slice(3);
  const me = board?.me ?? null;
  const meOffBoard = !!me && me.place > 50;
  const rise = appear.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });

  return (
    <LinearGradient colors={['#6A2CF0', '#4B3BF5', '#2F7BFF']} style={styles.fill}>
      {/* David 12.11: «самолётики должны летать везде» - white on the violet */}
      <AirplaneBackground color="#FFFFFF" />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <View style={styles.header}>
          <Pressable onPress={onBack} hitSlop={10} style={styles.hbtn} accessibilityLabel="Назад">
            <ChevronLeft size={wp(26)} color="#FFFFFF" strokeWidth={2.6} />
          </Pressable>
          <View style={styles.titleRow}>
            <Crown size={wp(30)} />
            <Text style={styles.title}>{c.title}</Text>
          </View>
          <Pressable
            onPress={() => setInfo((v) => !v)}
            hitSlop={10}
            style={styles.hbtn}
            accessibilityLabel="Info">
            <Info size={wp(24)} color="#FFFFFF" strokeWidth={2.2} />
          </Pressable>
        </View>

        {info && (
          <View style={styles.infoCard}>
            <Text style={styles.infoText}>{c.info}</Text>
          </View>
        )}

        <View style={styles.tabs}>
          {(['month', 'all'] as const).map((p) => (
            <Pressable
              key={p}
              onPress={() => setPeriod(p)}
              style={[styles.tab, period === p && styles.tabOn]}
              accessibilityRole="tab"
              accessibilityState={{ selected: period === p }}>
              <Text style={[styles.tabText, period === p && styles.tabTextOn]}>
                {p === 'month' ? c.month : c.all}
              </Text>
            </Pressable>
          ))}
        </View>

        {state === 'loading' && !board ? (
          <View style={styles.center}>
            <ActivityIndicator color="#FFFFFF" size="large" />
          </View>
        ) : state === 'error' ? (
          <View style={styles.center}>
            <Text style={styles.emptyTitle}>{c.error}</Text>
            <PulsePressable onPress={() => void load(period)} style={styles.cta}>
              <Text style={styles.ctaText}>{c.retry}</Text>
            </PulsePressable>
          </View>
        ) : top.length === 0 ? (
          <View style={styles.center}>
            <Crown size={wp(64)} />
            <Text style={styles.emptyTitle}>{c.emptyTitle}</Text>
            <Text style={styles.emptyText}>{c.emptyText}</Text>
            <PulsePressable onPress={onSpin} style={styles.cta}>
              <Text style={styles.ctaText}>{c.spin}</Text>
            </PulsePressable>
          </View>
        ) : (
          <Animated.View
            style={[styles.fill, { opacity: appear, transform: [{ translateY: rise }] }]}>
            <ScrollView
              contentContainerStyle={[
                styles.scroll,
                { paddingBottom: hp(40) + insets.bottom },
                (meOffBoard || !me) && { paddingBottom: hp(110) + insets.bottom },
              ]}
              showsVerticalScrollIndicator={false}>
              <View style={styles.podium}>
                <PodiumSpot place={2} row={top[1]} lang={lang} avatarUri={avatarUri} />
                <PodiumSpot place={1} row={top[0]} lang={lang} avatarUri={avatarUri} />
                <PodiumSpot place={3} row={top[2]} lang={lang} avatarUri={avatarUri} />
              </View>
              {rest.length > 0 && (
                <View style={styles.panel}>
                  {rest.map((r) => (
                    <ListRow
                      key={`${r.place}-${r.name}`}
                      row={r}
                      lang={lang}
                      avatarUri={avatarUri}
                    />
                  ))}
                </View>
              )}
            </ScrollView>
            {(meOffBoard || !me) && (
              <View style={[styles.meBar, { bottom: hp(18) + insets.bottom }]}>
                {me ? (
                  <ListRow row={me} lang={lang} avatarUri={avatarUri} />
                ) : (
                  <View style={[styles.row, styles.rowMe]}>
                    <Text style={styles.meHint}>{c.notYet}</Text>
                  </View>
                )}
              </View>
            )}
          </Animated.View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(12),
    paddingTop: hp(6),
  },
  hbtn: {
    width: wp(42),
    height: wp(42),
    borderRadius: wp(21),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: wp(8) },
  title: {
    fontSize: fontSize(24),
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(30, 0, 80, 0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  infoCard: {
    marginHorizontal: wp(16),
    marginTop: hp(10),
    padding: wp(12),
    borderRadius: wp(16),
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  infoText: {
    fontSize: fontSize(13),
    lineHeight: fontSize(18),
    color: '#2A1663',
    fontWeight: '500',
  },
  tabs: {
    flexDirection: 'row',
    alignSelf: 'center',
    marginTop: hp(14),
    padding: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  tab: { paddingHorizontal: wp(18), paddingVertical: hp(7), borderRadius: 999 },
  tabOn: { backgroundColor: '#FFFFFF' },
  tabText: { fontSize: fontSize(13), fontWeight: '700', color: 'rgba(255, 255, 255, 0.9)' },
  tabTextOn: { color: '#4B2BD8' },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(32),
    gap: hp(10),
  },
  emptyTitle: { fontSize: fontSize(20), fontWeight: '800', color: '#FFFFFF', textAlign: 'center' },
  emptyText: {
    fontSize: fontSize(14),
    lineHeight: fontSize(20),
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
  },
  cta: {
    marginTop: hp(6),
    paddingHorizontal: wp(26),
    paddingVertical: hp(12),
    borderRadius: 999,
    backgroundColor: '#FFD43B',
  },
  ctaText: { fontSize: fontSize(15), fontWeight: '900', color: '#3A2400' },
  scroll: { paddingHorizontal: wp(14), paddingTop: hp(18), paddingBottom: hp(40) },

  /* podium */
  podium: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' },
  spot: { flex: 1, alignItems: 'center' },
  spotFirst: { flex: 1.15, zIndex: 2 },
  crown: { marginBottom: -hp(6), zIndex: 3 },
  glow: { position: 'absolute', top: -wp(60), alignSelf: 'center' },
  ring: { padding: 3 },
  emptyAvatar: { backgroundColor: 'rgba(255, 255, 255, 0.25)' },
  badge: {
    marginTop: -wp(14),
    width: wp(28),
    height: wp(28),
    borderRadius: wp(14),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    zIndex: 2,
  },
  badgeText: { fontSize: fontSize(15), fontWeight: '900' },
  block: {
    alignSelf: 'stretch',
    marginTop: -wp(8),
    marginHorizontal: wp(2),
    paddingTop: hp(14),
    paddingHorizontal: wp(6),
    borderTopLeftRadius: wp(16),
    borderTopRightRadius: wp(16),
    alignItems: 'center',
    gap: hp(6),
    overflow: 'hidden',
  },
  blockFirst: {
    shadowColor: '#FFC21A',
    shadowOpacity: 0.6,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  blockTop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: hp(6),
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },
  spotName: { fontSize: fontSize(15), fontWeight: '900', maxWidth: '100%' },
  spotPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    maxWidth: '100%',
    paddingHorizontal: wp(7),
    paddingVertical: hp(4),
    borderRadius: 999,
    backgroundColor: 'rgba(43, 18, 110, 0.82)',
  },
  spotAmount: { flexShrink: 1, fontSize: fontSize(11.5), fontWeight: '800', color: '#FFFFFF' },

  /* list */
  panel: {
    marginTop: -2,
    padding: wp(8),
    gap: hp(8),
    borderRadius: wp(24),
    backgroundColor: 'rgba(255, 255, 255, 0.82)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.9)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(10),
    paddingHorizontal: wp(10),
    paddingVertical: hp(8),
    borderRadius: wp(18),
    backgroundColor: '#F4F2FF',
    borderWidth: 1,
    borderColor: '#E4DEFF',
  },
  rowMe: { backgroundColor: '#FFF8DB', borderColor: '#FFD43B' },
  place: {
    width: wp(30),
    height: wp(30),
    borderRadius: wp(15),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E6E2FF',
  },
  placeText: { fontSize: fontSize(14), fontWeight: '900', color: '#2A1663' },
  avatarLetter: { color: '#FFFFFF', fontWeight: '900' },
  rowName: { flex: 1, fontSize: fontSize(15), fontWeight: '800', color: '#2A1663' },
  rowYou: { fontSize: fontSize(12), fontWeight: '800', color: '#C27C00' },
  amountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingLeft: wp(6),
    paddingRight: wp(10),
    paddingVertical: hp(5),
    borderRadius: 999,
    backgroundColor: '#3B1C8C',
  },
  amountText: { fontSize: fontSize(12.5), fontWeight: '900', color: '#FFD54A' },
  meBar: { position: 'absolute', left: wp(14), right: wp(14), bottom: hp(18) },
  meHint: {
    flex: 1,
    textAlign: 'center',
    fontSize: fontSize(13),
    fontWeight: '700',
    color: '#5B4300',
  },
});
