import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Clock, Play } from 'lucide-react-native';
import { PulsePressable } from '@/shared/ui/PressPulse';
import { wp, hp, fontSize } from '@/shared/lib/responsive';

type Props =
  | {
      state: 'ready';
      /** "Просмотр рекламы". */
      label: string;
      /** "+0,01 TWA = 1 прокрутка". */
      reward: string;
      onPress: () => void;
      accessibilityLabel?: string;
    }
  | { state: 'cooldown'; label: string; time: string; accessibilityLabel?: string }
  | { state: 'loading'; label: string };

/**
 * Ad button for the wheel card, David's request: the same white capsule as
 * "Играть сейчас" so people see where to watch an ad, sitting where the card's
 * subtitle used to be. Three states share one size, so the card doesn't jump:
 * ready (play icon, "Просмотр рекламы", "+0,01 TWA = 1 прокрутка"), cooldown (clock, "До рекламы",
 * time), and loading while the ad is shown.
 */
export function AdCapsule(props: Props) {
  if (props.state === 'cooldown') {
    return (
      <View
        style={[styles.capsule, styles.muted]}
        accessibilityLabel={props.accessibilityLabel ?? `${props.label} ${props.time}`}>
        <View style={[styles.icon, styles.iconMuted]}>
          <Clock size={wp(15)} color="#FFFFFF" strokeWidth={2.6} />
        </View>
        <View style={styles.text}>
          <Text style={styles.titleMuted} numberOfLines={1}>
            {props.label}
          </Text>
          <Text style={[styles.subMuted, styles.time]} numberOfLines={1}>
            {props.time}
          </Text>
        </View>
      </View>
    );
  }
  if (props.state === 'loading') {
    return (
      <View style={[styles.capsule, styles.muted]}>
        <ActivityIndicator color="#FFFFFF" size="small" />
        <Text style={styles.titleMuted} numberOfLines={1}>
          {props.label}
        </Text>
      </View>
    );
  }
  return (
    <PulsePressable
      onPress={props.onPress}
      ringRadius={wp(20)}
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? `${props.label}, ${props.reward}`}
      style={styles.capsule}>
      <View style={styles.icon}>
        <Play size={wp(13)} color="#FFFFFF" fill="#FFFFFF" strokeWidth={2.4} />
      </View>
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={1}>
          {props.label}
        </Text>
        <Text style={styles.sub} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
          {props.reward}
        </Text>
      </View>
    </PulsePressable>
  );
}

const styles = StyleSheet.create({
  capsule: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: wp(7),
    minHeight: hp(44),
    paddingLeft: wp(6),
    paddingRight: wp(12),
    paddingVertical: hp(5),
    borderRadius: wp(22),
    backgroundColor: '#FFFFFF',
  },
  muted: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  icon: {
    width: wp(30),
    height: wp(30),
    borderRadius: wp(15),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#7C3AED',
  },
  iconMuted: { backgroundColor: 'rgba(255, 255, 255, 0.22)' },
  text: { flexShrink: 1 },
  title: { fontSize: fontSize(12.5), fontWeight: '700', color: '#1E293B' },
  sub: { fontSize: fontSize(10.5), fontWeight: '700', color: '#7C3AED' },
  titleMuted: { fontSize: fontSize(12), fontWeight: '600', color: '#FFFFFF' },
  subMuted: { fontSize: fontSize(14), fontWeight: '800', color: '#FFFFFF' },
  time: { fontVariant: ['tabular-nums'] },
});
