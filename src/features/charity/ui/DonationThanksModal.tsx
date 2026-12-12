import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Heart } from 'lucide-react-native';
import { wp, hp, fontSize } from '@/shared/lib/responsive';

type Props = {
  /** null — hidden. */
  visible: boolean;
  title: string;
  text: string;
  buttonLabel: string;
  onClose: () => void;
};

/** "Thank you" popup after a successful donation — same card language as
 *  AdRewardModal/UpdateAvailableModal (so every app-wide popup matches),
 *  content-sized rather than image-backed so there's no aspectRatio box to
 *  get wrong on Android. */
export function DonationThanksModal({ visible, title, text, buttonLabel, onClose }: Props) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.card}>
          <View style={styles.badge}>
            <Heart size={wp(32)} color="#FFFFFF" fill="#FFFFFF" strokeWidth={0} />
          </View>

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.text}>{text}</Text>

          <Pressable onPress={onClose} accessibilityRole="button" style={{ alignSelf: 'stretch' }}>
            <LinearGradient colors={['#F87171', '#DC2626']} style={styles.button}>
              <Text style={styles.buttonText}>{buttonLabel}</Text>
            </LinearGradient>
          </Pressable>
        </View>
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
    backgroundColor: '#FFFFFF',
    borderRadius: wp(28),
    paddingTop: hp(28),
    paddingBottom: hp(20),
    paddingHorizontal: wp(22),
    alignItems: 'center',
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
  badge: {
    width: wp(72),
    height: wp(72),
    borderRadius: wp(22),
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(14),
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 8,
  },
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
  button: {
    marginTop: hp(22),
    borderRadius: wp(16),
    paddingVertical: hp(15),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  buttonText: { fontSize: fontSize(16), fontWeight: '800', color: '#FFFFFF' },
});
