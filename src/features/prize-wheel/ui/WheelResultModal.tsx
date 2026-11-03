import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Copy, Check, MessageCircle } from 'lucide-react-native';
import { GoldPill } from '@/shared/ui/three-d';
import { GAME_FONT, GAME_FONT_BOLD } from '@/shared/ui/fonts';
import { SECTORS, type Lang, type SectorId } from '../model/sectors';
import { WHEEL_COPY } from '../model/copy';
import type { SpinResult } from '../api/wheelApi';
import { CoinBurst } from './CoinBurst';

/** Prize art cut from the wheel itself (scripts/wheel-art/build.py). */
const TILES: Record<SectorId, number> = {
  hotel7: require('../../../../assets/wheel/prize_hotel7.jpg'),
  twa1: require('../../../../assets/wheel/prize_twa1.jpg'),
  twa001: require('../../../../assets/wheel/prize_twa001.jpg'),
  twa5: require('../../../../assets/wheel/prize_twa5.jpg'),
  tour3: require('../../../../assets/wheel/prize_tour3.jpg'),
  excursion: require('../../../../assets/wheel/prize_excursion.jpg'),
  gift: require('../../../../assets/wheel/prize_gift.jpg'),
  free_spin: require('../../../../assets/wheel/prize_free_spin.jpg'),
  empty: require('../../../../assets/wheel/prize_empty.jpg'),
};

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

type Props = {
  result: SpinResult | null;
  lang: Lang;
  /** Free spins left after this result — the main button says "free" then. */
  freeSpins: number;
  onClose: () => void;
  onSpinAgain: () => void;
  onWriteChat: (draft: string) => void;
};

/**
 * Result card after a spin, in the wheel's own visual language: navy card
 * with a gold frame, the prize tile cut from the wheel, gold 3D button.
 * Backdrop fades, card rises from scale 0.92 (never from nothing), the tile
 * pops a beat later. One clear next step per outcome.
 */
export function WheelResultModal({
  result,
  lang,
  freeSpins,
  onClose,
  onSpinAgain,
  onWriteChat,
}: Props) {
  const t = WHEEL_COPY[lang];
  const anim = useRef(new Animated.Value(0)).current;
  const tile = useRef(new Animated.Value(0)).current;
  const [copied, setCopied] = useState(false);
  const visible = !!result;

  useEffect(() => {
    if (!visible) return;
    setCopied(false);
    anim.setValue(0);
    tile.setValue(0);
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 280, easing: EASE_OUT, useNativeDriver: true }),
      Animated.spring(tile, {
        toValue: 1,
        delay: 120,
        damping: 11,
        stiffness: 160,
        mass: 0.8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible, anim, tile]);

  if (!result) return null;
  const sector = SECTORS.find((x) => x.id === result.sectorId) ?? SECTORS[SECTORS.length - 1];
  const prize = sector.title[lang] ?? sector.title.ru;
  const draft = t.chatDraft.replace('{prize}', prize).replace('{code}', result.code ?? '');
  const againLabel = freeSpins > 0 ? t.spinFree : t.again;

  const copyCode = async () => {
    if (!result.code) return;
    await Clipboard.setStringAsync(result.code);
    setCopied(true);
  };

  const kicker =
    result.kind === 'promo'
      ? t.promoTitle
      : result.kind === 'twa'
        ? t.winTitle
        : result.kind === 'free_spin'
          ? t.freeTitle
          : t.emptyTitle;
  const headline =
    result.kind === 'twa'
      ? `+${result.amount ?? sector.amount} TWA`
      : result.kind === 'promo'
        ? prize
        : null;
  const text =
    result.kind === 'twa'
      ? t.twaText
      : result.kind === 'free_spin'
        ? t.freeText
        : result.kind === 'empty'
          ? t.emptyText
          : t.promoText;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent>
      <Animated.View style={[styles.backdrop, { opacity: anim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={t.close} />
        <Animated.View
          style={{
            width: '100%',
            alignItems: 'center',
            opacity: anim,
            transform: [
              { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
            ],
          }}>
          <GameCard>
            <Text style={[styles.kicker, result.kind === 'empty' && styles.kickerMuted]}>
              {kicker}
            </Text>

            <Animated.View
              style={[
                styles.tileWrap,
                {
                  transform: [
                    { scale: tile.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) },
                  ],
                  opacity: tile,
                },
              ]}>
              <Image source={TILES[sector.id]} style={styles.tile} />
            </Animated.View>

            {headline && (
              <Text style={[styles.headline, result.kind === 'twa' && styles.headlineGold]}>
                {headline}
              </Text>
            )}

            {result.kind === 'promo' && (
              <View style={styles.codeBox}>
                <Text style={styles.codeLabel}>{t.promoCode}</Text>
                <Text
                  style={styles.code}
                  selectable
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.7}>
                  {result.code}
                </Text>
                <Pressable
                  onPress={copyCode}
                  style={styles.copyBtn}
                  hitSlop={8}
                  accessibilityRole="button">
                  {copied ? (
                    <Check size={16} color="#4ADE80" strokeWidth={3} />
                  ) : (
                    <Copy size={16} color="#FFD84A" strokeWidth={2.6} />
                  )}
                  <Text style={[styles.copyText, copied && { color: '#4ADE80' }]}>
                    {copied ? t.copied : t.copy}
                  </Text>
                </Pressable>
              </View>
            )}

            <Text style={styles.text}>{text}</Text>

            {result.kind === 'promo' ? (
              <>
                <GameButton label={t.writeChat} icon onPress={() => onWriteChat(draft)} />
                <GameTextButton label={t.later} onPress={onClose} />
              </>
            ) : (
              <>
                <GameButton
                  label={result.kind === 'free_spin' ? t.spinFree : againLabel}
                  onPress={onSpinAgain}
                />
                {result.kind === 'empty' && <GameTextButton label={t.close} onPress={onClose} />}
              </>
            )}
          </GameCard>
        </Animated.View>
        <CoinBurst play={visible && result.kind !== 'empty'} />
      </Animated.View>
    </Modal>
  );
}

/* ─────────────────────────── shared game pieces ────────────────────────── */

export function GameCard({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.cardOuter}>
      <View style={styles.cardInner}>{children}</View>
    </View>
  );
}

export function GameButton({
  label,
  onPress,
  icon,
}: {
  label: string;
  onPress: () => void;
  icon?: boolean;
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
      onPressIn={() => to(0.97)}
      onPressOut={() => to(1)}
      accessibilityRole="button"
      style={styles.btnWrap}>
      <Animated.View style={{ transform: [{ scale: press }] }}>
        <GoldPill depth={6} style={styles.btnPill}>
          <View style={styles.btnRow}>
            {icon && <MessageCircle size={22} color="#2B1300" strokeWidth={2.8} />}
            <Text style={styles.btnText} numberOfLines={1}>
              {label}
            </Text>
          </View>
        </GoldPill>
      </Animated.View>
    </Pressable>
  );
}

export function GameTextButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} style={styles.textBtn} accessibilityRole="button">
      <Text style={styles.textBtnLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(3, 12, 34, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
  },
  cardOuter: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 30,
    padding: 3,
    backgroundColor: '#F7C531',
    shadowColor: '#FFB800',
    shadowOpacity: 0.55,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
    elevation: 12,
  },
  cardInner: {
    borderRadius: 27,
    backgroundColor: '#0B2C6E',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 246, 196, 0.55)',
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 14,
    alignItems: 'center',
  },
  kicker: {
    fontFamily: GAME_FONT,
    fontSize: 28,
    lineHeight: 32,
    color: '#FFD84A',
    textAlign: 'center',
    textShadowColor: '#7A3300',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 0,
  },
  kickerMuted: { color: '#FFFFFF', textShadowColor: 'rgba(0,0,0,0.45)' },
  tileWrap: {
    marginTop: 16,
    borderRadius: 24,
    padding: 3,
    backgroundColor: '#F7C531',
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  tile: { width: 132, height: 132, borderRadius: 21 },
  headline: {
    marginTop: 16,
    fontFamily: GAME_FONT,
    fontSize: 24,
    lineHeight: 28,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  headlineGold: {
    fontSize: 40,
    lineHeight: 44,
    color: '#FFD84A',
    fontVariant: ['tabular-nums'],
    textShadowColor: '#7A3300',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 0,
  },
  codeBox: {
    alignSelf: 'stretch',
    marginTop: 16,
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255, 216, 74, 0.8)',
    backgroundColor: 'rgba(255, 216, 74, 0.08)',
    paddingTop: 10,
    paddingBottom: 8,
    paddingHorizontal: 12,
  },
  codeLabel: {
    fontFamily: GAME_FONT_BOLD,
    fontSize: 12,
    letterSpacing: 0.5,
    color: 'rgba(255,255,255,0.7)',
  },
  code: {
    marginTop: 2,
    fontFamily: GAME_FONT,
    fontSize: 26,
    letterSpacing: 2,
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginTop: 2,
  },
  copyText: { fontFamily: GAME_FONT_BOLD, fontSize: 14, color: '#FFD84A' },
  text: {
    marginTop: 12,
    fontSize: 15,
    lineHeight: 21,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
  },
  btnWrap: { alignSelf: 'stretch', marginTop: 18 },
  btnPill: { minHeight: 58, justifyContent: 'center', paddingHorizontal: 16 },
  btnRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnText: { fontFamily: GAME_FONT, fontSize: 20, color: '#2B1300' },
  textBtn: { paddingVertical: 12 },
  textBtnLabel: { fontFamily: GAME_FONT_BOLD, fontSize: 15, color: 'rgba(255,255,255,0.65)' },
});
