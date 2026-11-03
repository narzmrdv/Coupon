import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Copy, Check, MessageCircle } from 'lucide-react-native';
import { wp, hp, fontSize } from '@/shared/lib/responsive';
import { CoinStack, GoldPill } from '@/shared/ui/three-d';
import { SECTORS, type Lang } from '../model/sectors';
import { WHEEL_COPY } from '../model/copy';
import type { SpinResult } from '../api/wheelApi';

const PHOTOS: Record<string, number> = {
  hotel7: require('../../../../assets/wheel/hotel.jpg'),
  tour3: require('../../../../assets/wheel/tour.jpg'),
  excursion: require('../../../../assets/wheel/excursion.jpg'),
  gift: require('../../../../assets/gift_box.png'),
};

type Props = {
  result: SpinResult | null;
  lang: Lang;
  /** Free spins left after this result — the main button says "free" then. */
  freeSpins: number;
  onClose: () => void;
  onSpinAgain: () => void;
  onWriteChat: (draft: string) => void;
};

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

/**
 * Result card after a spin. Centered modal: backdrop fades, card rises from
 * scale 0.95 (never from nothing). One clear next step per outcome:
 * TWA → spin again; promo → copy code / write to chat; empty → spin again.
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
  const [copied, setCopied] = useState(false);
  const visible = !!result;

  useEffect(() => {
    if (visible) {
      setCopied(false);
      anim.setValue(0);
      Animated.timing(anim, {
        toValue: 1,
        duration: 260,
        easing: EASE_OUT,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, anim]);

  if (!result) return null;
  const sector = SECTORS.find((s) => s.id === result.sectorId) ?? SECTORS[SECTORS.length - 1];
  const prize = sector.title[lang] ?? sector.title.ru;

  const copyCode = async () => {
    if (!result.code) return;
    await Clipboard.setStringAsync(result.code);
    setCopied(true);
  };
  const draft = t.chatDraft.replace('{prize}', prize).replace('{code}', result.code ?? '');

  const cardStyle = {
    opacity: anim,
    transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) }],
  };
  const againLabel = freeSpins > 0 ? t.spinFree : t.again;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent>
      <Animated.View style={[styles.backdrop, { opacity: anim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={t.close} />
        <Animated.View style={[styles.card, cardStyle]}>
          {result.kind === 'twa' && (
            <>
              <Text style={styles.kicker}>{t.winTitle}</Text>
              <CoinStack size={wp(96)} tone={result.sectorId === 'twa1' ? 'blue' : 'gold'} />
              <Text style={styles.amount}>+{result.amount ?? sector.amount} TWA</Text>
              <Text style={styles.text}>{t.twaText}</Text>
              <MainButton label={againLabel} onPress={onSpinAgain} />
            </>
          )}

          {result.kind === 'free_spin' && (
            <>
              <Text style={styles.kicker}>{t.freeTitle}</Text>
              <Text style={styles.text}>{t.freeText}</Text>
              <MainButton label={t.spinFree} onPress={onSpinAgain} />
            </>
          )}

          {result.kind === 'empty' && (
            <>
              <Text style={styles.kickerMuted}>{t.emptyTitle}</Text>
              <Text style={styles.text}>{t.emptyText}</Text>
              <MainButton label={againLabel} onPress={onSpinAgain} />
              <TextButton label={t.close} onPress={onClose} />
            </>
          )}

          {result.kind === 'promo' && (
            <>
              <Text style={styles.kicker}>{t.promoTitle}</Text>
              {PHOTOS[sector.id] !== undefined && (
                <Image
                  source={PHOTOS[sector.id]}
                  style={sector.id === 'gift' ? styles.giftImg : styles.photo}
                  resizeMode={sector.id === 'gift' ? 'contain' : 'cover'}
                />
              )}
              <Text style={styles.prize}>{prize}</Text>
              <View style={styles.codeBox}>
                <View style={styles.codeTextBox}>
                  <Text style={styles.codeLabel}>{t.promoCode}</Text>
                  <Text
                    style={styles.code}
                    selectable
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.6}>
                    {result.code}
                  </Text>
                </View>
                <Pressable onPress={copyCode} style={styles.copyBtn} accessibilityRole="button">
                  {copied ? (
                    <Check size={wp(16)} color="#16A34A" />
                  ) : (
                    <Copy size={wp(16)} color="#1E6FE0" />
                  )}
                  <Text style={[styles.copyText, copied && { color: '#16A34A' }]}>
                    {copied ? t.copied : t.copy}
                  </Text>
                </Pressable>
              </View>
              <Text style={styles.text}>{t.promoText}</Text>
              <MainButton label={t.writeChat} icon onPress={() => onWriteChat(draft)} />
              <TextButton label={t.later} onPress={onClose} />
            </>
          )}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

function MainButton({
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
      style={styles.mainWrap}>
      <Animated.View style={{ transform: [{ scale: press }] }}>
        <GoldPill depth={wp(5)} style={styles.mainPill}>
          <View style={styles.mainRow}>
            {icon && <MessageCircle size={wp(20)} color="#0E2350" strokeWidth={2.6} />}
            <Text style={styles.mainText}>{label}</Text>
          </View>
        </GoldPill>
      </Animated.View>
    </Pressable>
  );
}

function TextButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} style={styles.textBtn} accessibilityRole="button">
      <Text style={styles.textBtnLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 18, 48, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: wp(24),
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: wp(28),
    paddingHorizontal: wp(22),
    paddingTop: hp(24),
    paddingBottom: hp(18),
    alignItems: 'center',
    gap: hp(10),
    borderWidth: 3,
    borderColor: '#FFD54A',
  },
  kicker: { fontSize: fontSize(24), fontWeight: '900', color: '#0E2350', textAlign: 'center' },
  kickerMuted: { fontSize: fontSize(22), fontWeight: '900', color: '#334155', textAlign: 'center' },
  amount: {
    fontSize: fontSize(36),
    fontWeight: '900',
    color: '#E08A00',
    fontVariant: ['tabular-nums'],
  },
  prize: { fontSize: fontSize(20), fontWeight: '800', color: '#0E2350', textAlign: 'center' },
  text: { fontSize: fontSize(15), lineHeight: fontSize(21), color: '#475569', textAlign: 'center' },
  photo: { width: '100%', height: hp(120), borderRadius: wp(16) },
  giftImg: { width: wp(110), height: wp(130) },
  codeBox: {
    width: '100%',
    alignItems: 'center',
    borderRadius: wp(16),
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#93C5FD',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: wp(12),
    paddingTop: hp(10),
    paddingBottom: hp(4),
  },
  codeTextBox: { alignSelf: 'stretch', alignItems: 'center' },
  codeLabel: { fontSize: fontSize(12), color: '#64748B', fontWeight: '600' },
  code: {
    fontSize: fontSize(24),
    fontWeight: '900',
    color: '#0E2350',
    letterSpacing: 1.5,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(5),
    paddingVertical: hp(6),
    paddingHorizontal: wp(8),
  },
  copyText: { fontSize: fontSize(13), fontWeight: '700', color: '#1E6FE0' },
  mainWrap: { width: '100%', marginTop: hp(6) },
  mainPill: { minHeight: hp(56), justifyContent: 'center' },
  mainRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp(8) },
  mainText: { fontSize: fontSize(18), fontWeight: '900', color: '#0E2350' },
  textBtn: { paddingVertical: hp(6) },
  textBtnLabel: { fontSize: fontSize(15), fontWeight: '700', color: '#64748B' },
});
