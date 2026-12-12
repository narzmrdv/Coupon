import React from 'react';
import { Dimensions, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { wp, fontSize } from '@/shared/lib/responsive';

type Props = {
  /** null/undefined — hidden. A number (even 0) shows the modal. */
  amount: number | null | undefined;
  title: string;
  receivedLabel: string;
  buttonLabel: string;
  onClose: () => void;
};

// assets/ad.png — gift box, confetti, check mark, "0,01 TWA" pill (the
// reward is a fixed amount for watching an ad, so that part is baked into
// the art) and a blank purple button. Only the three translatable strings
// below are overlaid in code; everything else is the image.
const AD_ART = require('../../../../assets/ad.png');
const AD_ART_RATIO = 1237 / 1271;

// No flexbox for the card at all: width/height/left/top are plain numbers
// computed once in JS. Centering via flex (justifyContent/alignItems) plus
// percentage width plus aspectRatio — in any combination tried so far —
// kept landing this card off in a screen corner on Android. Absolute
// pixel coordinates leave Yoga nothing to get wrong.
const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const CARD_W = Math.min(SCREEN_W - wp(56), 340);
const CARD_H = CARD_W / AD_ART_RATIO;
const CARD_LEFT = (SCREEN_W - CARD_W) / 2;
const CARD_TOP = (SCREEN_H - CARD_H) / 2;

/**
 * Reward popup after watching an ad — built from assets/ad.png with
 * translated text laid over the blank areas David left in it. The whole
 * card (not just the button) closes the modal, same as tapping "Отлично!".
 */
export function AdRewardModal({ amount, title, receivedLabel, buttonLabel, onClose }: Props) {
  const visible = amount !== null && amount !== undefined;

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <Pressable onPress={onClose} accessibilityRole="button" style={styles.card}>
          <Image source={AD_ART} style={styles.art} resizeMode="contain" />

          <View style={styles.titleSlot} pointerEvents="none">
            <Text style={styles.title} numberOfLines={1}>{title}</Text>
          </View>
          <View style={styles.receivedSlot} pointerEvents="none">
            <Text style={styles.received} numberOfLines={1}>{receivedLabel}</Text>
          </View>
          <View style={styles.buttonSlot} pointerEvents="none">
            <Text style={styles.buttonText} numberOfLines={1}>{buttonLabel}</Text>
          </View>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
  },
  card: {
    position: 'absolute',
    left: CARD_LEFT,
    top: CARD_TOP,
    width: CARD_W,
    height: CARD_H,
  },
  art: {
    width: CARD_W,
    height: CARD_H,
  },
  titleSlot: {
    position: 'absolute',
    left: CARD_W * 0.38,
    top: CARD_H * 0.42,
    width: CARD_W * 0.52,
    height: CARD_H * 0.09,
    justifyContent: 'center',
  },
  title: {
    fontSize: fontSize(19),
    fontWeight: '800',
    color: '#1E293B',
  },
  receivedSlot: {
    position: 'absolute',
    left: CARD_W * 0.08,
    top: CARD_H * 0.495,
    width: CARD_W * 0.84,
    height: CARD_H * 0.06,
    alignItems: 'center',
    justifyContent: 'center',
  },
  received: {
    fontSize: fontSize(14),
    fontWeight: '500',
    color: '#475569',
  },
  buttonSlot: {
    position: 'absolute',
    left: CARD_W * 0.15,
    top: CARD_H * 0.75,
    width: CARD_W * 0.7,
    height: CARD_H * 0.08,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: fontSize(16),
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
