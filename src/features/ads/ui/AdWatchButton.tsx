import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { wp, fontSize } from '@/shared/lib/responsive';
import { CoinStack, GoldPill } from '@/shared/ui/three-d';
import { GAME_FONT } from '@/shared/ui/fonts';
import { PulsePressable } from '@/shared/ui/PressPulse';

type Props = {
  /** "Смотреть сейчас" / "Дивитися зараз" / "Watch now". */
  label: string;
  /** Reward line, e.g. "+0,01 TWA". */
  reward: string;
  disabled?: boolean;
  accessibilityLabel?: string;
  onPress: () => void;
};

/**
 * Ready state of the ad button, in the wheel's game style (David asked for
 * the same look as "Крутить"): glossy gold 3D pill, "Смотреть сейчас" on
 * top, a coin and "+0,01 TWA" below, the shared press pulse. Presentational
 * only — RewardedAdButton owns the ad logic.
 */
export function AdWatchButton({ label, reward, disabled, accessibilityLabel, onPress }: Props) {
  return (
    <PulsePressable
      onPress={onPress}
      disabled={disabled}
      ringRadius={wp(32)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `${label}, ${reward}`}>
      <GoldPill depth={wp(5)} style={styles.pill}>
        <View style={styles.content}>
          <Text style={styles.label} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
            {label}
          </Text>
          <View style={styles.rewardRow}>
            {/* the flat stack fills only the left half of its box */}
            <View style={styles.coin}>
              <CoinStack size={wp(26)} tone="gold" showFront={false} />
            </View>
            <Text style={styles.reward}>{reward}</Text>
          </View>
        </View>
      </GoldPill>
    </PulsePressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: wp(64),
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: wp(6),
  },
  label: {
    fontFamily: GAME_FONT,
    fontSize: fontSize(12),
    lineHeight: fontSize(15),
    color: '#2B1300',
    textAlign: 'center',
  },
  rewardRow: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(3),
    marginTop: wp(1),
  },
  coin: {
    marginRight: -wp(10),
    marginTop: -wp(2),
  },
  reward: {
    fontFamily: GAME_FONT,
    fontSize: fontSize(15),
    lineHeight: fontSize(18),
    color: '#2B1300',
  },
});
