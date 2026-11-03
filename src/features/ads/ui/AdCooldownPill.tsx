import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Clock } from 'lucide-react-native';
import { wp, hp, fontSize } from '@/shared/lib/responsive';

type Props = {
  /** "До рекламы" / "До реклами" / "Next ad in". */
  label: string;
  /** Already formatted countdown, e.g. "14:59" or "1:05:30". */
  time: string;
  accessibilityLabel?: string;
};

/**
 * Cooldown state of the ad button: label on top, time below, as in
 * David's sample. The one-line "next ad in 00:00" phrase didn't fit on
 * RU/UK and the digits got cut off, so label and digits get a line each.
 */
export function AdCooldownPill({ label, time, accessibilityLabel }: Props) {
  return (
    <View style={styles.pill} accessibilityLabel={accessibilityLabel}>
      <View style={styles.labelRow}>
        <Clock size={wp(13)} color="#FFFFFF" strokeWidth={2.4} />
        <Text style={styles.label} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
          {label}
        </Text>
      </View>
      <Text style={styles.time} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {time}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: hp(2),
    width: '100%',
    minHeight: hp(56),
    backgroundColor: '#152A4D',
    borderRadius: wp(18),
    paddingHorizontal: wp(12),
    paddingVertical: hp(8),
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(5),
    maxWidth: '100%',
  },
  label: {
    flexShrink: 1,
    fontSize: fontSize(13),
    fontWeight: '600',
    color: '#FFFFFF',
  },
  time: {
    fontSize: fontSize(20),
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.5,
    color: '#FFFFFF',
  },
});
