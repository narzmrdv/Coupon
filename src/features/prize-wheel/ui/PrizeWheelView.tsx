import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft, Info } from 'lucide-react-native';
import { wp, hp, fontSize } from '@/shared/lib/responsive';
import { CoinStack, GoldPill } from '@/shared/ui/three-d';
import { SECTORS, SPIN_PRICE, chanceLabel, type Lang } from '../model/sectors';
import { WHEEL_COPY } from '../model/copy';
import type { SpinResult, WheelApi, WheelState } from '../api/wheelApi';
import { PrizeWheel, type PrizeWheelHandle } from './PrizeWheel';
import { WheelResultModal } from './WheelResultModal';

type Props = {
  api: WheelApi;
  lang: Lang;
  onBack: () => void;
  onTopUp: () => void;
  onWriteChat: (draft: string) => void;
  /** Called after every spin so the rest of the app can refresh the balance. */
  onBalanceChange?: () => void;
};

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

/**
 * "Колесо удачи" screen, navigation-free so it can be previewed on the web.
 * Flow: state from server → Spin → server draws and charges → wheel glides
 * to the returned sector → result card. The spin button is locked from the
 * tap until the result card closes, so one tap = one paid spin.
 */
export function PrizeWheelView({
  api,
  lang,
  onBack,
  onTopUp,
  onWriteChat,
  onBalanceChange,
}: Props) {
  const t = WHEEL_COPY[lang];
  const { width } = useWindowDimensions();
  const wheelSize = Math.min(width - wp(28), 400);
  const wheel = useRef<PrizeWheelHandle>(null);

  const [state, setState] = useState<WheelState | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<SpinResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [oddsOpen, setOddsOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      setState(await api.getState());
      setUnavailable(false);
    } catch {
      // Endpoint not deployed yet (or offline): show the wheel, lock the button.
      setUnavailable(true);
    }
  }, [api]);

  useEffect(() => {
    void load();
  }, [load]);

  const freeSpins = state?.freeSpins ?? 0;
  const price = state?.spinPrice ?? SPIN_PRICE;
  const canPay = (state?.balance ?? 0) + 1e-9 >= price;
  const canSpin = !!state && !spinning && !unavailable && (freeSpins > 0 || canPay);

  const spin = useCallback(async () => {
    if (!state || spinning) return;
    setError(null);
    setResult(null);
    setSpinning(true);
    try {
      const r = await api.spin(freeSpins > 0);
      await wheel.current?.spinTo(r.sectorId);
      setState((s) => (s ? { ...s, balance: r.balance, freeSpins: r.freeSpins } : s));
      setResult(r);
      onBalanceChange?.();
    } catch {
      setError(t.error);
    } finally {
      setSpinning(false);
    }
  }, [api, freeSpins, onBalanceChange, spinning, state, t.error]);

  const spinAgain = () => {
    setResult(null);
    // Let the card fade before the wheel starts moving.
    setTimeout(() => void spin(), 180);
  };

  const balanceText = state
    ? state.balance.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU', { maximumFractionDigits: 2 })
    : '—';

  return (
    <LinearGradient colors={['#0E5BD8', '#0A3A9E', '#062765']} style={styles.root}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <View style={styles.header}>
          <Pressable onPress={onBack} style={styles.back} hitSlop={10} accessibilityRole="button">
            <ChevronLeft size={wp(24)} color="#FFFFFF" strokeWidth={2.6} />
          </Pressable>
          <Pressable
            onPress={() => setOddsOpen(true)}
            style={styles.oddsChip}
            hitSlop={8}
            accessibilityRole="button">
            <Info size={wp(15)} color="#FFE68A" strokeWidth={2.4} />
            <Text style={styles.oddsChipText}>{t.odds}</Text>
          </Pressable>
        </View>

        <GoldTitle text={t.title} />
        <Text style={styles.subtitle}>{t.subtitle}</Text>

        <View style={styles.chips}>
          <View style={styles.chip}>
            <Text style={styles.chipLabel}>{t.balance}</Text>
            <Text style={styles.chipValue}>{balanceText} TWA</Text>
          </View>
          {freeSpins > 0 && (
            <View style={[styles.chip, styles.chipFree]}>
              <Text style={styles.chipLabel}>{t.freeSpins}</Text>
              <Text style={styles.chipValue}>{freeSpins}</Text>
            </View>
          )}
        </View>

        <View style={styles.wheelWrap}>
          <PrizeWheel ref={wheel} size={wheelSize} lang={lang} />
        </View>

        {unavailable ? (
          <Text style={styles.note}>{t.unavailable}</Text>
        ) : !state ? (
          <ActivityIndicator color="#FFFFFF" style={{ marginTop: hp(16) }} />
        ) : !canPay && freeSpins === 0 && !spinning ? (
          <>
            <Text style={styles.note}>{t.notEnough}</Text>
            <SpinButton title={t.topUp} onPress={onTopUp} />
          </>
        ) : (
          <SpinButton
            title={spinning ? t.spinning : t.spin}
            price={spinning ? undefined : freeSpins > 0 ? t.free : `${price} TWA`}
            coin={freeSpins === 0}
            disabled={!canSpin}
            onPress={spin}
          />
        )}
        {error && <Text style={styles.error}>{error}</Text>}
      </ScrollView>

      <WheelResultModal
        result={result}
        lang={lang}
        freeSpins={freeSpins}
        onClose={() => setResult(null)}
        onSpinAgain={spinAgain}
        onWriteChat={(d) => {
          setResult(null);
          onWriteChat(d);
        }}
      />
      <OddsModal open={oddsOpen} lang={lang} onClose={() => setOddsOpen(false)} />
    </LinearGradient>
  );
}

/* ─────────────────────────────── pieces ────────────────────────────────── */

/** Big gold title with a hard drop shadow — the game-poster look of the mockup. */
function GoldTitle({ text }: { text: string }) {
  return (
    <View style={styles.titleWrap} accessibilityRole="header">
      <Text style={[styles.title, styles.titleShadow]} numberOfLines={1} adjustsFontSizeToFit>
        {text.toUpperCase()}
      </Text>
      <Text style={[styles.title, StyleSheet.absoluteFill]} numberOfLines={1} adjustsFontSizeToFit>
        {text.toUpperCase()}
      </Text>
    </View>
  );
}

function SpinButton({
  title,
  price,
  coin = true,
  disabled,
  onPress,
}: {
  title: string;
  price?: string;
  coin?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const press = useRef(new Animated.Value(1)).current;
  const to = (v: number) =>
    Animated.timing(press, {
      toValue: v,
      duration: 140,
      easing: EASE_OUT,
      useNativeDriver: true,
    }).start();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => to(0.97)}
      onPressOut={() => to(1)}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={styles.spinWrap}>
      <Animated.View style={{ transform: [{ scale: press }], opacity: disabled ? 0.6 : 1 }}>
        <GoldPill depth={wp(7)} style={styles.spinPill}>
          <Text style={styles.spinTitle} numberOfLines={1} adjustsFontSizeToFit>
            {title.toUpperCase()}
          </Text>
          {price && (
            <View style={styles.priceRow}>
              {coin && <CoinStack size={wp(30)} tone="gold" showFront={false} />}
              <Text style={styles.priceText}>{price}</Text>
            </View>
          )}
        </GoldPill>
      </Animated.View>
    </Pressable>
  );
}

function OddsModal({ open, lang, onClose }: { open: boolean; lang: Lang; onClose: () => void }) {
  const t = WHEEL_COPY[lang];
  return (
    <Modal
      transparent
      visible={open}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent>
      <View style={styles.oddsBackdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.oddsCard}>
          <Text style={styles.oddsTitle}>{t.oddsTitle}</Text>
          {[...SECTORS]
            .sort((a, b) => b.weight - a.weight)
            .map((s) => (
              <View key={s.id} style={styles.oddsRow}>
                <View style={[styles.oddsDot, { backgroundColor: s.colors[0] }]} />
                <Text style={styles.oddsName}>{s.title[lang]}</Text>
                <Text style={styles.oddsPct}>{chanceLabel(s.weight, lang)}</Text>
              </View>
            ))}
          <Text style={styles.oddsNote}>{t.oddsNote}</Text>
          <Pressable onPress={onClose} style={styles.oddsClose} accessibilityRole="button">
            <Text style={styles.oddsCloseText}>{t.close}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    alignItems: 'center',
    paddingHorizontal: wp(14),
    paddingTop: hp(52),
    paddingBottom: hp(40),
  },
  header: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  back: {
    width: wp(40),
    height: wp(40),
    borderRadius: wp(20),
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  oddsChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(6),
    paddingHorizontal: wp(12),
    paddingVertical: hp(8),
    borderRadius: wp(20),
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  oddsChipText: { color: '#FFE68A', fontSize: fontSize(13), fontWeight: '700' },
  titleWrap: { marginTop: hp(6), alignSelf: 'stretch', alignItems: 'center' },
  title: {
    fontSize: fontSize(40),
    fontWeight: '900',
    color: '#FFD233',
    textAlign: 'center',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(255, 246, 196, 0.9)',
    textShadowOffset: { width: 0, height: -1 },
    textShadowRadius: 0,
  },
  titleShadow: {
    color: '#9A4F00',
    transform: [{ translateY: 4 }],
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
  },
  subtitle: {
    marginTop: hp(4),
    color: '#FFFFFF',
    fontSize: fontSize(15),
    fontWeight: '600',
    textAlign: 'center',
    opacity: 0.95,
  },
  chips: { flexDirection: 'row', gap: wp(10), marginTop: hp(14) },
  chip: {
    paddingHorizontal: wp(14),
    paddingVertical: hp(8),
    borderRadius: wp(16),
    backgroundColor: 'rgba(4, 20, 60, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
  },
  chipFree: { borderColor: '#FFD233' },
  chipLabel: { color: 'rgba(255,255,255,0.75)', fontSize: fontSize(11), fontWeight: '600' },
  chipValue: {
    color: '#FFFFFF',
    fontSize: fontSize(16),
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  wheelWrap: { marginTop: hp(16) },
  spinWrap: { alignSelf: 'stretch', marginTop: hp(20), marginHorizontal: wp(16) },
  spinPill: {
    minHeight: hp(76),
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(6),
  },
  spinTitle: { fontSize: fontSize(28), fontWeight: '900', color: '#2A1600', letterSpacing: 1 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: wp(6), marginTop: -hp(2) },
  priceText: { fontSize: fontSize(18), fontWeight: '900', color: '#2A1600' },
  note: {
    marginTop: hp(18),
    color: '#FFFFFF',
    fontSize: fontSize(14),
    textAlign: 'center',
    opacity: 0.9,
  },
  error: { marginTop: hp(12), color: '#FFD1D1', fontSize: fontSize(13), textAlign: 'center' },
  oddsBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 18, 48, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: wp(24),
  },
  oddsCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: wp(24),
    padding: wp(20),
    gap: hp(8),
  },
  oddsTitle: { fontSize: fontSize(20), fontWeight: '900', color: '#0E2350', marginBottom: hp(4) },
  oddsRow: { flexDirection: 'row', alignItems: 'center', gap: wp(10), paddingVertical: hp(3) },
  oddsDot: { width: wp(12), height: wp(12), borderRadius: wp(6) },
  oddsName: { flex: 1, fontSize: fontSize(14), color: '#1E293B', fontWeight: '600' },
  oddsPct: {
    fontSize: fontSize(14),
    color: '#0E2350',
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  oddsNote: {
    marginTop: hp(6),
    fontSize: fontSize(12),
    lineHeight: fontSize(17),
    color: '#64748B',
  },
  oddsClose: {
    alignSelf: 'center',
    marginTop: hp(6),
    paddingVertical: hp(8),
    paddingHorizontal: wp(16),
  },
  oddsCloseText: { fontSize: fontSize(15), fontWeight: '700', color: '#1E6FE0' },
});
