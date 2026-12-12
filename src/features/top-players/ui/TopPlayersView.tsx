import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Ellipse, G, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';
import { ChevronLeft } from 'lucide-react-native';
import { CoinStackShapes } from '@/shared/ui/three-d';
import { PulsePressable } from '@/shared/ui/PressPulse';
import { wp, hp, fontSize } from '@/shared/lib/responsive';
import { AspectBox } from '@/shared/ui/AspectBox';
import type { TopApi, TopBoard, TopRow } from '../api/topApi';
import { useScreenBusy } from '@/shared/ui/ScreenLoader/ScreenLoader';

export type TopLang = 'ru' | 'en' | 'uk';

const BG = require('../../../../assets/top-fon.png');
const HEADER_ART = require('../../../../assets/top_header.png');
const PODIUM_ART = require('../../../../assets/top_colum.png');
const HEADER_AR = 2003 / 618;
const PODIUM_AR = 1251 / 1192;

const COPY: Record<
  TopLang,
  {
    title: string;
    you: string;
    notYet: string;
    emptyTitle: string;
    emptyText: string;
    spin: string;
    retry: string;
    error: string;
    free: string;
    drawLabel: string;
    endsIn: string;
    endsOn: string;
  }
> = {
  ru: {
    title: 'Топ игроков',
    you: 'Вы',
    notYet: 'Выиграйте TWA на колесе, чтобы попасть в рейтинг',
    emptyTitle: 'Пока никто не выиграл',
    emptyText: 'Крутите колесо удачи и станьте первым в топе!',
    spin: 'Крутить колесо',
    retry: 'Повторить',
    error: 'Не удалось загрузить рейтинг',
    free: 'Свободно',
    drawLabel: 'Розыгрыш месяца',
    endsIn: 'До конца розыгрыша:',
    endsOn: 'Завершение: 01 числа каждого месяца',
  },
  en: {
    title: 'Top players',
    you: 'You',
    notYet: 'Win TWA on the wheel to get into the ranking',
    emptyTitle: 'No winners yet',
    emptyText: 'Spin the wheel of fortune and be the first on the board!',
    spin: 'Spin the wheel',
    retry: 'Retry',
    error: 'Could not load the ranking',
    free: 'Open',
    drawLabel: 'Monthly draw',
    endsIn: 'Draw ends in:',
    endsOn: 'Ends on the 1st of every month',
  },
  uk: {
    title: 'Топ гравців',
    you: 'Ви',
    notYet: 'Виграйте TWA на колесі, щоб потрапити в рейтинг',
    emptyTitle: 'Поки ніхто не виграв',
    emptyText: 'Крутіть колесо удачі та станьте першим у топі!',
    spin: 'Крутити колесо',
    retry: 'Повторити',
    error: 'Не вдалося завантажити рейтинг',
    free: 'Вільно',
    drawLabel: 'Розіграш місяця',
    endsIn: 'До кінця розіграшу:',
    endsOn: 'Завершення: 01 числа кожного місяця',
  },
};

export function formatTwa(n: number, lang: TopLang) {
  const s = n.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${s} TWA`;
}

/** "До конца розыгрыша" — the draw always ends at the start of next month, so this needs no backend field at all. */
function useMonthEndCountdown(lang: TopLang) {
  const [label, setLabel] = useState('');
  useEffect(() => {
    const unit = {
      ru: { d: 'д', h: 'ч', m: 'мин' },
      en: { d: 'd', h: 'h', m: 'min' },
      uk: { d: 'д', h: 'г', m: 'хв' },
    }[lang];
    const tick = () => {
      const now = new Date();
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0, 0);
      const totalMin = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 60000));
      const days = Math.floor(totalMin / (60 * 24));
      const hours = Math.floor((totalMin % (60 * 24)) / 60);
      const mins = totalMin % 60;
      setLabel(days > 0 ? `${days}${unit.d} ${hours}${unit.h} ${mins}${unit.m}` : `${hours}${unit.h} ${mins}${unit.m}`);
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [lang]);
  return label;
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

/** Real photo (stored server-side, public to everyone in the ranking) with a letter fallback. */
function Avatar({ name, size, uri }: { name: string; size: number; uri?: string | null }) {
  // A stale/unreachable uri (e.g. a device-local path left over from before
  // an app update) must fall back to the initial instead of rendering blank.
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [uri]);
  if (uri && !failed) {
    return (
      <Image
        source={{ uri }}
        // overflow: 'hidden' is required on Android — without it the
        // borderRadius clip is ignored and the photo shows as a square.
        style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden' }}
        resizeMode="cover"
        onError={() => setFailed(true)}
      />
    );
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

/**
 * The ranking position (small pill, real wheel-win total) is always live.
 * `prizePhotoUrl`/`prizeText`/`prizeTwa` are the admin-set monthly reward for
 * that rank — optional on purpose: the backend doesn't have them yet (see the
 * prompt delivered alongside this change), so until it does these slots
 * simply don't render instead of showing fake placeholder content.
 */
function PodiumSpot({
  row,
  place,
  lang,
  avatarUri,
  frame,
}: {
  row?: TopRow;
  place: 1 | 2 | 3;
  lang: TopLang;
  avatarUri?: string | null;
  frame: { avatar: Box; rank: Box; name: Box; prize: Box; prizePill?: Box };
}) {
  const av = place === 1 ? wp(79) : wp(56);
  return (
    <>
      <View style={[styles.pctBox, frame.avatar, styles.centerRow]}>
        {row ? (
          // No number/letter placeholder here on purpose — the artwork's own
          // circle (gold/blue/green) already marks the place; a real photo is
          // the only thing drawn on top of it.
          (row.me ? avatarUri : row.avatarUrl) ? (
            <Avatar name={row.name} size={av} uri={row.me ? avatarUri : row.avatarUrl} />
          ) : null
        ) : (
          <View style={[styles.emptyAvatar, { width: av, height: av, borderRadius: av / 2 }]} />
        )}
      </View>
      <View style={[styles.pctBox, frame.rank, styles.centerRow]}>
        <View style={[styles.rankPill, place === 1 && styles.rankPillPlace1]}>
          <Coins size={wp(14)} />
          <Text style={styles.rankPillText} numberOfLines={1}>
            {row ? formatTwa(row.total, lang) : '—'}
          </Text>
        </View>
      </View>
      <View style={[styles.pctBox, frame.name, styles.centerRow]}>
        <Text
          style={[styles.spotName, place === 1 && styles.spotNamePlace1]}
          numberOfLines={1}
          adjustsFontSizeToFit>
          {row ? (row.me ? `${row.name} · ${COPY[lang].you}` : row.name) : COPY[lang].free}
        </Text>
      </View>
      {row?.prizePhotoUrl ? (
        <View style={[styles.pctBox, frame.prize, styles.prizeBox]}>
          <View style={[styles.prizePhotoFrame, place === 1 && styles.prizePhotoFramePlace1]}>
            <Image source={{ uri: row.prizePhotoUrl }} style={styles.prizePhoto} resizeMode="cover" />
          </View>
          {row.prizeText ? (
            <Text style={styles.prizeText} numberOfLines={2}>
              {row.prizeText}
            </Text>
          ) : null}
        </View>
      ) : row?.prizeTwa ? (
        // Its own tight box, measured against the art's own pill (not the
        // photo slot's box): centers in the pill and shrinks instead of
        // overflowing it for a bigger admin-set amount.
        <View style={[styles.pctBox, frame.prizePill ?? frame.prize, styles.prizePillBox]}>
          <Text
            style={styles.prizeTwaText}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.5}>
            {formatTwa(row.prizeTwa, lang)}
          </Text>
        </View>
      ) : null}
    </>
  );
}

type Box = { left: `${number}%`; top: `${number}%`; width: `${number}%`; height: `${number}%` };

// Measured directly against top_colum.png's own drawn circles/pedestals (the
// art has real blue/gold/green circle frames and pill shapes baked in — these
// boxes line the overlays up with those, not with a guessed grid).
const FRAME: Record<1 | 2 | 3, { avatar: Box; rank: Box; name: Box; prize: Box; prizePill?: Box }> = {
  2: {
    avatar: { left: '8.5%', top: '26%', width: '18%', height: '18%' },
    rank: { left: '2%', top: '48%', width: '29%', height: '6%' },
    name: { left: '2%', top: '55%', width: '29%', height: '6.5%' },
    prize: { left: '3%', top: '63%', width: '26%', height: '33%' },
    prizePill: { left: '4%', top: '89%', width: '25%', height: '8%' },
  },
  1: {
    avatar: { left: '37.6%', top: '12.5%', width: '24%', height: '20%' },
    rank: { left: '31%', top: '43%', width: '36%', height: '6%' },
    name: { left: '32%', top: '55%', width: '36%', height: '7%' },
    prize: { left: '32%', top: '62%', width: '34%', height: '34%' },
  },
  3: {
    avatar: { left: '73.8%', top: '26.7%', width: '17.5%', height: '18%' },
    rank: { left: '68%', top: '48%', width: '29%', height: '6%' },
    name: { left: '68%', top: '55%', width: '29%', height: '6.5%' },
    prize: { left: '70%', top: '62.5%', width: '27%', height: '33%' },
    // The bottom pill baked into the art (not the whole photo/caption slot
    // above it) — measured directly off its own blue fill so the amount
    // centers inside the oval instead of sitting low against its edge.
    prizePill: { left: '68%', top: '85%', width: '31%', height: '11.5%' },
  },
};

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
      <Avatar name={row.name} size={wp(40)} uri={row.me ? avatarUri : row.avatarUrl} />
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
  const countdown = useMonthEndCountdown(lang);
  const [board, setBoard] = useState<TopBoard | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  useScreenBusy(state === 'loading' && !board);
  const appear = useRef(new Animated.Value(0)).current;

  const load = useCallback(async () => {
    setState('loading');
    try {
      const b = await api.getTop('month');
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
  }, [api, appear]);

  useEffect(() => {
    void load();
  }, [load]);

  const top = board?.top ?? [];
  const rest = top.slice(3);
  const me = board?.me ?? null;
  const meOffBoard = !!me && me.place > 50;
  const rise = appear.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });

  return (
    <ImageBackground source={BG} style={styles.fill} resizeMode="cover">
      <View style={styles.scrim} pointerEvents="none" />
      <SafeAreaView style={styles.fill} edges={['top']}>
        <View style={styles.header}>
          <Pressable onPress={onBack} hitSlop={10} style={styles.hbtn} accessibilityLabel="Назад">
            <ChevronLeft size={wp(26)} color="#FFFFFF" strokeWidth={2.6} />
          </Pressable>
          <View style={styles.titleRow}>
            <Crown size={wp(26)} />
            <Text style={styles.title}>{c.title}</Text>
          </View>
          <View style={styles.hbtnGhost} />
        </View>

        {state === 'loading' && !board ? (
          <View style={styles.center}>
            <ActivityIndicator color="#FFFFFF" size="large" />
          </View>
        ) : state === 'error' ? (
          <View style={styles.center}>
            <Text style={styles.emptyTitle}>{c.error}</Text>
            <PulsePressable onPress={() => void load()} style={styles.cta}>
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
              {/* Prize-draw banner — real art, live countdown (needs no backend field: the draw always ends at next month's start) */}
              <AspectBox ar={HEADER_AR} style={styles.banner}>
                {({ w, h }) => (
                  <>
                    <Image source={HEADER_ART} style={{ width: w, height: h }} resizeMode="contain" />
                    <View style={[styles.pctBox, styles.bannerLabel]}>
                      <Text style={styles.bannerLabelText}>{c.drawLabel}</Text>
                    </View>
                    <View style={[styles.pctBox, styles.bannerCenter]}>
                      <Text style={styles.bannerSmall} numberOfLines={1}>
                        {c.endsIn}
                      </Text>
                      <Text style={styles.bannerBig} numberOfLines={1}>
                        {countdown}
                      </Text>
                      <Text style={styles.bannerTiny} numberOfLines={1}>
                        {c.endsOn}
                      </Text>
                    </View>
                  </>
                )}
              </AspectBox>

              {/* Podium — real art, live names/photos/totals over it */}
              <AspectBox ar={PODIUM_AR} style={styles.podium}>
                {({ w, h }) => (
                  <>
                    <Image source={PODIUM_ART} style={{ width: w, height: h }} resizeMode="contain" />
                    <PodiumSpot
                      place={2}
                      row={top[1]}
                      lang={lang}
                      avatarUri={avatarUri}
                      frame={FRAME[2]}
                    />
                    <PodiumSpot
                      place={1}
                      row={top[0]}
                      lang={lang}
                      avatarUri={avatarUri}
                      frame={FRAME[1]}
                    />
                    <PodiumSpot
                      place={3}
                      row={top[2]}
                      lang={lang}
                      avatarUri={avatarUri}
                      frame={FRAME[3]}
                    />
                  </>
                )}
              </AspectBox>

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
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(20, 15, 50, 0.3)',
  },
  pctBox: { position: 'absolute' },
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
  // Right side used to hold the (!) info button — removed, but the title must
  // stay visually centered, so this keeps the same footprint with no visible circle.
  hbtnGhost: {
    width: wp(42),
    height: wp(42),
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: wp(8) },
  title: {
    fontSize: fontSize(22),
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(30, 0, 80, 0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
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
  scroll: { paddingHorizontal: wp(14), paddingTop: hp(14), paddingBottom: hp(40) },

  /* banner */
  banner: { width: '100%', position: 'relative' },
  bannerLabel: {
    left: '5.5%',
    top: '48%',
    width: '21%',
    transform: [{ translateY: -14 }, { rotate: '-7deg' }],
  },
  bannerLabelText: {
    fontSize: fontSize(10),
    fontWeight: '800',
    color: '#6B4A9C',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  bannerCenter: {
    left: '18%',
    top: '0%',
    width: '68%',
    height: '90%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerSmall: { marginTop: 10, fontSize: fontSize(13), fontWeight: '600', color: '#FFFFFF' },
  bannerBig: {
    marginTop: 10,
    marginLeft: wp(36),
    fontSize: fontSize(19),
    fontWeight: '900',
    color: '#FFD700',
    transform: [{ translateX: wp(8) }],
  },
  bannerTiny: { marginTop: 20, fontSize: fontSize(11), fontWeight: '600', color: '#FFFFFF' },

  /* podium */
  podium: { width: '100%', position: 'relative', marginTop: hp(18) },
  emptyAvatar: { backgroundColor: 'rgba(255, 255, 255, 0.35)' },
  centerRow: { alignItems: 'center', justifyContent: 'center' },
  rankPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    maxWidth: '100%',
    paddingHorizontal: wp(8),
    paddingVertical: hp(3),
    borderRadius: 999,
    backgroundColor: 'rgba(29, 78, 216, 0.92)',
  },
  rankPillText: { flexShrink: 1, fontSize: fontSize(10.5), fontWeight: '800', color: '#FFFFFF' },
  // Place 1's pedestal gives the rank pill/name a bit more headroom than
  // 2/3's — nudged up so they don't sit with extra gap under the big circle.
  rankPillPlace1: { marginBottom: 15 },
  spotName: { fontSize: fontSize(12.5), fontWeight: '800', color: '#FFFFFF', maxWidth: '100%' },
  spotNamePlace1: { marginBottom: 40 },
  // overflow:'hidden' on the frame (not just the image) is what actually clips an
  // uploaded photo whose aspect ratio doesn't match the slot — without it tall/wide
  // admin-uploaded prize photos spill out of the pedestal.
  prizePhotoFrame: { flex: 1, width: '72%', marginTop: 4, borderRadius: wp(18), overflow: 'hidden' },
  prizePhotoFramePlace1: { width: '70%' },
  prizePhoto: { width: '100%', height: '100%' },
  prizeText: {
    fontSize: fontSize(9),
    fontWeight: '800',
    color: '#000000',
    textAlign: 'center',
  },
  prizeBox: { alignItems: 'center', justifyContent: 'flex-end' },
  prizePillBox: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: wp(4) },
  prizeTwaText: {
    width: '100%',
    fontSize: fontSize(14),
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },

  /* list */
  panel: {
    marginTop: hp(22),
    padding: wp(8),
    gap: hp(10),
    borderRadius: wp(24),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(12),
    paddingHorizontal: wp(16),
    paddingVertical: hp(10),
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.7)',
  },
  rowMe: { backgroundColor: 'rgba(255, 244, 191, 0.85)', borderColor: '#FFD43B' },
  place: {
    width: wp(26),
    height: wp(26),
    borderRadius: wp(13),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
  },
  placeText: { fontSize: fontSize(12), fontWeight: '800', color: '#1E293B' },
  avatarLetter: { color: '#FFFFFF', fontWeight: '900' },
  rowName: { flex: 1, fontSize: fontSize(14), fontWeight: '800', color: '#0F172A' },
  rowYou: { fontSize: fontSize(11), fontWeight: '800', color: '#C27C00' },
  amountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingLeft: wp(8),
    paddingRight: wp(12),
    paddingVertical: hp(6),
    borderRadius: 999,
    backgroundColor: '#16233F',
  },
  amountText: { fontSize: fontSize(12), fontWeight: '900', color: '#FFD66B' },
  meBar: { position: 'absolute', left: wp(14), right: wp(14), bottom: hp(18) },
  meHint: {
    flex: 1,
    textAlign: 'center',
    fontSize: fontSize(13),
    fontWeight: '700',
    color: '#5B4300',
  },
});
