import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Megaphone } from 'lucide-react-native';
import { PulsePressable } from '@/shared/ui/PressPulse';
import { wp, hp, fontSize } from '@/shared/lib/responsive';

type Props = {
  /** "Реклама" — the small tag on the top edge. */
  tag: string;
  /** "Ваша реклама". */
  line1: string;
  /** "в приложении!" — on a pink marker, as in David's sample. */
  line2: string;
  onPress: () => void;
  accessibilityLabel?: string;
};

/**
 * "Ваша реклама в приложении!" — David's slot for advertisers on the balance
 * card, left of "Купить TWA" (his sample, 05.11). A tap opens a chat with a
 * ready message, so a business can ask about placing an ad.
 */
export function AdvertiseTile({ tag, line1, line2, onPress, accessibilityLabel }: Props) {
  return (
    <PulsePressable
      onPress={onPress}
      ringRadius={wp(16)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `${line1} ${line2}`}
      style={styles.tile}>
      <View style={styles.tag}>
        <Megaphone size={wp(11)} color="#1E293B" strokeWidth={2.6} />
        <Text style={styles.tagText} numberOfLines={1}>
          {tag}
        </Text>
      </View>
      <View style={styles.row}>
        <View style={styles.text}>
          <Text style={styles.line1} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
            {line1}
          </Text>
          <View style={styles.marker}>
            <Text
              style={styles.line2}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}>
              {line2}
            </Text>
          </View>
        </View>
      </View>
    </PulsePressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    justifyContent: 'center',
    minHeight: hp(58),
    paddingHorizontal: wp(6),
    paddingTop: hp(11),
    paddingBottom: hp(7),
    borderRadius: wp(16),
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    shadowColor: '#0B3B8C',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  tag: {
    position: 'absolute',
    top: -hp(9),
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(3),
    paddingHorizontal: wp(8),
    paddingVertical: hp(2),
    borderRadius: wp(8),
    backgroundColor: '#FFD43B',
  },
  tagText: { fontSize: fontSize(10), fontWeight: '800', color: '#1E293B' },
  row: { alignItems: 'center' },
  text: { alignItems: 'center', gap: hp(3) },
  line1: { fontSize: fontSize(13), fontWeight: '800', color: '#0F2A5C' },
  marker: {
    maxWidth: '100%',
    paddingHorizontal: wp(5),
    paddingVertical: hp(1),
    borderRadius: wp(5),
    backgroundColor: '#E6007E',
  },
  line2: { fontSize: fontSize(11.5), fontWeight: '800', color: '#FFFFFF' },
});
