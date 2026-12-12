import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Rocket, Sparkles } from 'lucide-react-native';
import { wp, hp, fontSize } from '../lib/responsive';

type Props = {
  /** null — hidden. A version string shows the modal. */
  version: string | null;
  title: string;
  text: string;
  laterLabel: string;
  updateLabel: string;
  onLater: () => void;
  onUpdate: () => void;
};

/** "New version available" — same card language as AdRewardModal, so every
 *  app-wide popup reads as one family instead of a grab-bag of styles. */
export function UpdateAvailableModal({
  version,
  title,
  text,
  laterLabel,
  updateLabel,
  onLater,
  onUpdate,
}: Props) {
  const visible = !!version;
  const anim = useRef(new Animated.Value(0)).current;
  const badge = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    anim.setValue(0);
    badge.setValue(0);
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(badge, { toValue: 1, delay: 100, damping: 10, stiffness: 160, mass: 0.8, useNativeDriver: true }),
    ]).start();
  }, [visible, anim, badge]);

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onLater} statusBarTranslucent>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onLater} />
        <Animated.View
          style={[
            styles.card,
            {
              opacity: anim,
              transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
            },
          ]}>
          <LinearGradient colors={['#FFFFFF', '#EFF6FF']} style={[StyleSheet.absoluteFill, styles.cardBg]} />

          <Animated.View
            style={[
              styles.badgeWrap,
              {
                transform: [{ scale: badge.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
                opacity: badge,
              },
            ]}>
            <LinearGradient colors={['#38BDF8', '#2563EB']} style={styles.badge}>
              <Rocket size={wp(32)} color="#FFFFFF" strokeWidth={2} />
            </LinearGradient>
            <Sparkles size={wp(16)} color="#FBBF24" style={styles.sparkleTL} />
            <Sparkles size={wp(12)} color="#FBBF24" style={styles.sparkleBR} />
          </Animated.View>

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.text}>{text.replace('{version}', version ?? '')}</Text>

          <Pressable onPress={onUpdate} accessibilityRole="button" style={{ alignSelf: 'stretch' }}>
            <LinearGradient colors={['#38BDF8', '#2563EB']} style={styles.updateButton}>
              <Text style={styles.updateButtonText}>{updateLabel}</Text>
            </LinearGradient>
          </Pressable>
          <Pressable onPress={onLater} accessibilityRole="button" style={styles.laterBtn} hitSlop={10}>
            <Text style={styles.laterText}>{laterLabel}</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: wp(28),
  },
  card: {
    width: '100%',
    maxWidth: 340,
    borderRadius: wp(28),
    paddingTop: hp(40),
    paddingBottom: hp(20),
    paddingHorizontal: wp(22),
    alignItems: 'center',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 12,
  },
  cardBg: {
    borderRadius: wp(28),
  },
  badgeWrap: {
    marginBottom: hp(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    width: wp(72),
    height: wp(72),
    borderRadius: wp(22),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 10,
    transform: [{ rotate: '-6deg' }],
  },
  sparkleTL: { position: 'absolute', top: -hp(6), left: -wp(10) },
  sparkleBR: { position: 'absolute', bottom: -hp(2), right: -wp(12) },
  title: {
    fontSize: fontSize(19),
    fontWeight: '800',
    color: '#1E293B',
    textAlign: 'center',
  },
  text: {
    marginTop: hp(10),
    fontSize: fontSize(14),
    lineHeight: fontSize(20),
    color: '#475569',
    textAlign: 'center',
  },
  updateButton: {
    marginTop: hp(22),
    borderRadius: wp(16),
    paddingVertical: hp(15),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  updateButtonText: { fontSize: fontSize(16), fontWeight: '800', color: '#FFFFFF' },
  laterBtn: { marginTop: hp(12), paddingVertical: hp(4) },
  laterText: { fontSize: fontSize(14), fontWeight: '600', color: '#94A3B8' },
});
