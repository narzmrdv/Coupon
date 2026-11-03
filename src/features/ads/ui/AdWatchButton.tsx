import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { wp } from '@/shared/lib/responsive';

const AD_BUTTON_IMAGE_RATIO = 926 / 372;

type Props = {
  /** "Посмотреть рекламу" etc. — the only translatable part of the graphic. */
  label: string;
  /** Label size: the EN text is shorter and goes bigger. */
  labelSize: number;
  disabled?: boolean;
  accessibilityLabel?: string;
  onPress: () => void;
};

/**
 * Ready state of the ad button ("watch an ad, +0,01 TWA"), presentational
 * only — RewardedAdButton owns the ad logic. Split out so the same button
 * can be shown in previews.
 */
export function AdWatchButton({ label, labelSize, disabled, accessibilityLabel, onPress }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={styles.imageButtonWrapper}>
      {/* Layered translucent glow behind the button graphic — the PNG's own
          inner glow gets clipped at this small size, so this adds the
          "shine" the design calls for on both platforms (shadow alone
          doesn't render a colored glow on Android). */}
      <View style={styles.glowOuter} />
      <View style={styles.glowInner} />
      <Image
        source={require('../../../../assets/reklama_btn.png')}
        style={styles.adButtonImage}
        resizeMode="contain"
      />
      {/* Only "+0,01 TWA" stays baked into the PNG; the title is overlaid so
          it follows the app language. */}
      <View style={styles.adButtonTitleSlot} pointerEvents="none">
        <Text
          style={[styles.adButtonTitleText, { fontSize: labelSize, lineHeight: labelSize * 1.15 }]}
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.8}>
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  imageButtonWrapper: {
    width: '100%',
    aspectRatio: AD_BUTTON_IMAGE_RATIO,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowOuter: {
    position: 'absolute',
    width: '112%',
    height: '150%',
    borderRadius: wp(28),
    backgroundColor: 'rgba(56, 189, 248, 0.28)',
  },
  glowInner: {
    position: 'absolute',
    width: '106%',
    height: '125%',
    borderRadius: wp(22),
    backgroundColor: 'rgba(125, 211, 252, 0.35)',
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 16,
    elevation: 8,
  },
  adButtonImage: {
    width: '100%',
    height: '100%',
  },
  // Right of the clapperboard icon, above the "+0,01 TWA" line.
  adButtonTitleSlot: {
    position: 'absolute',
    left: '34%',
    top: '8%',
    width: '58%',
    height: '56%',
    justifyContent: 'center',
  },
  adButtonTitleText: {
    fontWeight: '800',
    fontStyle: 'italic',
    color: '#FFFFFF',
    textAlign: 'left',
  },
});
