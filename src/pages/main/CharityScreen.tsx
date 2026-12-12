import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Heart, Info, X } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { charityApi } from '@/entities/charity/api/charityApi';
import { useLanguage } from '@/shared/lib/hooks';
import { useBonus } from '@/shared/lib/hooks/useBonus';
import { Input } from '@/shared/ui/Input/Input';
import { wp, hp, fontSize } from '@/shared/lib/responsive';
import { formatTwaAmount } from '@/shared/constants/adRewards';
import { DonationThanksModal } from '@/features/charity/ui/DonationThanksModal';
import { AppAlert, useAppAlert } from '@/shared/ui/AppAlert';

// David's full per-language art, used as-is (not cropped) — it reserves its
// own blank strip under "Already supported by TWA: ..." for exactly the
// progress bar and button below, which are overlaid on top of it rather
// than stacked as separate cards underneath.
const DONATE_ART: Record<'en' | 'ru' | 'uk', ReturnType<typeof require>> = {
  en: require('../../../assets/donate_page_en.png'),
  ru: require('../../../assets/donate_page_ru.png'),
  uk: require('../../../assets/donate_page_uk.png'),
};
const DONATE_ART_RATIO = 1024 / 1536;

export const CharityScreen = () => {
  const navigation = useNavigation();
  const { t, language } = useLanguage();
  const copy = t.charity;
  const { balance, fetchBalance } = useBonus();

  const [totalDonated, setTotalDonated] = useState(0);
  const [monthlyGoal, setMonthlyGoal] = useState(0);
  const [amountInput, setAmountInput] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [thanksAmount, setThanksAmount] = useState<number | null>(null);
  const { showAlert, alertProps } = useAppAlert();

  const loadState = async () => {
    try {
      const state = await charityApi.getState();
      setTotalDonated(state.totalDonated);
      setMonthlyGoal(state.monthlyGoal);
    } catch {
      // Keep whatever was last known (0/0) — a failed refresh shouldn't block the screen.
    }
  };

  useEffect(() => {
    void loadState();
    void fetchBalance();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const locale = language === 'en' ? 'en-US' : language === 'uk' ? 'uk-UA' : 'ru-RU';
  const progress = monthlyGoal > 0 ? Math.min(1, totalDonated / monthlyGoal) : 0;

  const handleShowInfo = () => {
    showAlert(copy.title, copy.infoText);
  };

  const handleOpenModal = () => {
    setAmountInput('');
    setModalVisible(true);
  };

  const handleDonate = async () => {
    const amount = parseFloat(amountInput.replace(',', '.'));
    if (!Number.isFinite(amount) || amount <= 0) {
      showAlert(t.common.error, copy.invalidAmount);
      return;
    }
    if (balance && amount > (balance.available ?? 0)) {
      showAlert(t.common.error, copy.insufficientBalance);
      return;
    }
    setSubmitting(true);
    try {
      const result = await charityApi.donate(amount);
      setTotalDonated(result.totalDonated);
      await fetchBalance();
      setModalVisible(false);
      setThanksAmount(amount);
    } catch (error: any) {
      showAlert(t.common.error, copy.donateError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={styles.headerBtn}>
          <ArrowLeft size={wp(22)} color="#1E293B" strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{copy.title}</Text>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={handleShowInfo}
          style={styles.headerBtn}>
          <Info size={wp(22)} color="#0EA5E9" strokeWidth={2.2} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.artWrap}>
          <Image
            source={DONATE_ART[language as 'en' | 'ru' | 'uk'] ?? DONATE_ART.en}
            style={styles.art}
            resizeMode="contain"
          />

          {/* The two amounts David left blank in the art (the wide pill
              after "Already supported by TWA:" and the narrow one under
              "Goal per month:") — live numbers laid directly over them. */}
          <View style={styles.donatedAmountSlot} pointerEvents="none">
            <Text style={styles.donatedAmountText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
              {formatTwaAmount(totalDonated, locale)}
            </Text>
          </View>
          <View style={styles.goalAmountSlot} pointerEvents="none">
            <Text style={styles.goalAmountText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
              {formatTwaAmount(monthlyGoal, locale)}
            </Text>
          </View>

          {/* Sits where the button used to be overlaid — bigger and in the
              app's own style (gradient fill, % label) instead of a flat strip. */}
          <View style={styles.progressTrack} pointerEvents="none">
            <LinearGradient
              colors={['#60A5FA', '#2563EB']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressFill, { width: `${Math.max(progress * 100, 7)}%` }]}
            />
            <Text style={styles.progressLabel}>{Math.round(progress * 100)}%</Text>
          </View>
        </View>

        <TouchableOpacity activeOpacity={0.85} onPress={handleOpenModal} style={styles.donateButtonWrap}>
          <LinearGradient colors={['#38BDF8', '#0284C7']} style={styles.donateButton}>
            <Heart size={wp(18)} color="#FFFFFF" strokeWidth={2.2} />
            <Text style={styles.donateButtonText}>{copy.donateButton}</Text>
          </LinearGradient>
        </TouchableOpacity>
        <Text style={styles.tagline}>{copy.tagline}</Text>

        <View style={{ height: hp(24) }} />
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setModalVisible(false)}
              hitSlop={8}>
              <X size={wp(16)} color="#64748B" strokeWidth={2.5} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{copy.modalTitle}</Text>
            <Input
              label={copy.amountLabel}
              placeholder={copy.amountPlaceholder}
              value={amountInput}
              onChangeText={setAmountInput}
              keyboardType="decimal-pad"
              autoFocus
            />
            <TouchableOpacity
              activeOpacity={0.85}
              disabled={submitting}
              onPress={() => void handleDonate()}>
              <LinearGradient
                colors={submitting ? ['#94A3B8', '#94A3B8'] : ['#38BDF8', '#0284C7']}
                style={styles.modalConfirmBtn}>
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.modalConfirmText}>{copy.confirm}</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalCancelBtn}
              disabled={submitting}
              onPress={() => setModalVisible(false)}>
              <Text style={styles.modalCancelText}>{copy.cancel}</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <DonationThanksModal
        visible={thanksAmount !== null}
        title={copy.donateSuccessTitle}
        text={copy.donateSuccessText.replace('{amount}', formatTwaAmount(thanksAmount ?? 0, locale))}
        buttonLabel={copy.great}
        onClose={() => setThanksAmount(null)}
      />

      <AppAlert {...alertProps} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(16),
    paddingVertical: hp(12),
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerBtn: {
    width: wp(40),
    height: wp(40),
    borderRadius: wp(20),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  headerTitle: { fontSize: fontSize(18), fontWeight: '800', color: '#1E293B' },
  scroll: { padding: wp(16) },
  artWrap: {
    width: '100%',
    aspectRatio: DONATE_ART_RATIO,
    position: 'relative',
  },
  art: {
    width: '100%',
    height: '100%',
    borderRadius: wp(18),
  },
  // Coordinates measured directly off donate_page_ru.png's blank pills
  // (same template/positions across languages): wide pill ≈ x 53.7–70.6%,
  // y 75.4–78.5%; narrow pill ≈ x 78.9–96.3%, y 76.5–78.8% of the art.
  donatedAmountSlot: {
    position: 'absolute',
    left: '53.7%',
    width: '17%',
    top: '75.0%',
    height: '3.5%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donatedAmountText: {
    fontSize: fontSize(15),
    fontWeight: '800',
    color: '#78350F',
  },
  goalAmountSlot: {
    position: 'absolute',
    left: '78.5%',
    width: '18%',
    top: '76.0%',
    height: '3%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalAmountText: {
    fontSize: fontSize(12),
    fontWeight: '800',
    color: '#78350F',
  },
  // Positioned over the blank strip David left under "Already supported by
  // TWA: ..." in the art itself — takes the spot the button used to sit in,
  // now bigger and dressed up (gradient fill, heart cap, % label) instead
  // of a flat strip.
  progressTrack: {
    position: 'absolute',
    left: '8%',
    width: '84%',
    top: '84%',
    height: '9%',
    borderRadius: wp(20),
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    overflow: 'hidden',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: wp(20),
  },
  progressLabel: {
    alignSelf: 'center',
    fontSize: fontSize(15),
    fontWeight: '800',
    color: '#FFFFFF',
    textShadowColor: 'rgba(15, 23, 42, 0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  donateButtonWrap: {
    marginTop: hp(18),
  },
  donateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(10),
    borderRadius: wp(18),
    paddingVertical: hp(17),
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  donateButtonText: { fontSize: fontSize(16), fontWeight: '800', color: '#FFFFFF' },
  tagline: {
    marginTop: hp(10),
    fontSize: fontSize(13),
    fontWeight: '600',
    color: '#64748B',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: wp(28),
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: wp(22),
    padding: wp(20),
  },
  modalCloseBtn: {
    position: 'absolute',
    top: hp(12),
    right: wp(12),
    width: wp(28),
    height: wp(28),
    borderRadius: wp(14),
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: fontSize(18),
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: hp(16),
  },
  modalConfirmBtn: {
    borderRadius: wp(14),
    paddingVertical: hp(14),
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmText: { fontSize: fontSize(15), fontWeight: '700', color: '#FFFFFF' },
  modalCancelBtn: { marginTop: hp(10), alignItems: 'center', paddingVertical: hp(6) },
  modalCancelText: { fontSize: fontSize(14), fontWeight: '600', color: '#64748B' },
});
