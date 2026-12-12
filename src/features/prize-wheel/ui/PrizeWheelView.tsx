import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, Gift } from 'lucide-react-native';
import { CoinStack } from '@/shared/ui/three-d';
import { PulsePressable } from '@/shared/ui/PressPulse';
import { GAME_FONT, GAME_FONT_BOLD } from '@/shared/ui/fonts';
import { SPIN_PRICE, type Lang } from '../model/sectors';
import { WHEEL_COPY } from '../model/copy';
import type { SpinResult, WheelApi, WheelState } from '../api/wheelApi';
import { useScreenBusy } from '@/shared/ui/ScreenLoader/ScreenLoader';
import { PrizeWheel, VIEW_W, type PrizeWheelHandle } from './PrizeWheel';
import { WheelResultModal } from './WheelResultModal';
import { WinnersTicker } from './WinnersTicker';
import { MyPrizesSheet } from './MyPrizesSheet';
import { cachePrize, readUnseen, writeUnseen } from '../model/myPrizesCache';

type Props = {
  api: WheelApi;
  lang: Lang;
  onBack: () => void;
  onTopUp: () => void;
  onWriteChat: (draft: string) => void;
  /** Called after every spin so the rest of the app can refresh the balance. */
  onBalanceChange?: () => void;
};

/**
 * "Колесо удачи" screen — David's artwork, live. Navigation-free so it can be
 * previewed on the web. Flow: state from server → Spin → server draws and
 * charges → the disc glides to the returned sector → result card. The button
 * is locked from the tap until the card closes: one tap = one paid spin.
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
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const wheel = useRef<PrizeWheelHandle>(null);

  const [state, setState] = useState<WheelState | null>(null);
  useScreenBusy(state === null);
  const [unavailable, setUnavailable] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<SpinResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [spins, setSpins] = useState(0);
  const [prizesOpen, setPrizesOpen] = useState(false);
  // red dot on the gift: a win the player hasn't opened "Мои призы" for yet
  const [hasNew, setHasNew] = useState(false);
  const dot = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    void readUnseen().then(setHasNew);
  }, []);
  useEffect(() => {
    Animated.spring(dot, {
      toValue: hasNew ? 1 : 0,
      friction: 5,
      tension: 140,
      useNativeDriver: true,
    }).start();
  }, [hasNew, dot]);
  const openPrizes = () => {
    setPrizesOpen(true);
    setHasNew(false);
    void writeUnseen(false);
  };

  const load = useCallback(async () => {
    try {
      setState(await api.getState());
      setUnavailable(false);
    } catch {
      setUnavailable(true); // endpoint not deployed yet / offline
    }
  }, [api]);
  useEffect(() => {
    void load();
  }, [load]);

  const freeSpins = state?.freeSpins ?? 0;
  const price = state?.spinPrice ?? SPIN_PRICE;
  const canPay = (state?.balance ?? 0) + 1e-9 >= price;
  const needTopUp = !!state && !canPay && freeSpins === 0 && !spinning;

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
      void cachePrize(r);
      if (r.kind !== 'empty') {
        setHasNew(true);
        void writeUnseen(true);
      }
      setSpins((n) => n + 1);
      onBalanceChange?.();
    } catch {
      setError(t.error);
    } finally {
      setSpinning(false);
    }
  }, [api, freeSpins, onBalanceChange, spinning, state, t.error]);

  const spinAgain = () => {
    setResult(null);
    setTimeout(() => void spin(), 200);
  };

  // Fit the artwork to the width; centre it vertically between the header
  // and the winners ticker (art spans ~40…1200 ref px: crown → button bottom).
  const s = width / VIEW_W;
  const headerBottom = insets.top + 60;
  const linkH = 96 + insets.bottom; // winners ticker
  const artH = 1160 * s;
  const free = height - headerBottom - linkH - artH;
  const artTop = headerBottom - 40 * s + Math.max(0, free * 0.45);
  const below = artTop + 1200 * s;

  const balanceText = state
    ? state.balance.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU', { maximumFractionDigits: 2 })
    : '—';

  const buttonTitle = needTopUp ? t.topUp : spinning ? t.spinning : t.spin;
  const buttonSub = needTopUp || spinning ? undefined : freeSpins > 0 ? t.free : `${price} TWA`;

  return (
    <View style={styles.root}>
      <PrizeWheel
        ref={wheel}
        width={width}
        top={artTop}
        lang={lang}
        title={t.title}
        subtitle={t.subtitle}
        buttonTitle={buttonTitle}
        buttonSub={buttonSub}
        buttonCoin={freeSpins === 0}
        buttonDisabled={!state || unavailable || spinning}
        freeSpins={freeSpins}
        onPressButton={needTopUp ? onTopUp : spin}
      />

      {/* header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <PulsePressable
          onPress={() => setTimeout(onBack, 140)}
          style={styles.glassBtn}
          ringRadius={22}
          hitSlop={10}
          accessibilityRole="button">
          <ChevronLeft size={24} color="#FFFFFF" strokeWidth={2.8} />
        </PulsePressable>
        <View style={styles.balance}>
          <CoinStack size={30} tone="blue" />
          <View>
            <Text style={styles.balanceLabel}>{t.balance}</Text>
            <Text style={styles.balanceValue}>{balanceText} TWA</Text>
          </View>
        </View>
        <PulsePressable
          onPress={openPrizes}
          style={styles.glassBtn}
          ringRadius={22}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={t.myPrizes}>
          <Gift size={22} color="#FFD84A" strokeWidth={2.6} />
          <Animated.View
            pointerEvents="none"
            style={[styles.dot, { opacity: dot, transform: [{ scale: dot }] }]}
          />
        </PulsePressable>
      </View>

      <View style={[styles.below, { top: below + 10 }]} pointerEvents="box-none">
        <WinnersTicker api={api} lang={lang} refreshKey={spins} />
        {(unavailable || error || needTopUp) && (
          <Text style={styles.note}>{unavailable ? t.unavailable : (error ?? t.notEnough)}</Text>
        )}
      </View>

      <MyPrizesSheet
        visible={prizesOpen}
        api={api}
        lang={lang}
        onClose={() => setPrizesOpen(false)}
        onWriteChat={onWriteChat}
      />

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
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#061a40', overflow: 'hidden' },
  header: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  dot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF3B4A',
    borderWidth: 2,
    borderColor: '#061a40',
  },
  glassBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(6, 26, 64, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  balance: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 10,
    paddingRight: 16,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(6, 26, 64, 0.62)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 213, 74, 0.7)',
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 11,
    fontFamily: GAME_FONT_BOLD,
    letterSpacing: 0.3,
  },
  balanceValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: GAME_FONT,
    fontVariant: ['tabular-nums'],
  },
  below: { position: 'absolute', left: 20, right: 20, alignItems: 'center', gap: 12 },
  note: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 20,
    fontFamily: GAME_FONT_BOLD,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
});
