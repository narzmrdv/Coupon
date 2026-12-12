import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  ActivityIndicator,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, HelpCircle, CreditCard, Check, ShoppingCart, ArrowRight } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/app/navigation/MainStack';
import { AirplaneBackground } from '@/shared/ui/AirplaneBackground';
import { useLanguage } from '@/shared/lib/hooks';
import { useBonus } from '@/shared/lib/hooks/useBonus';
import { wp, hp, fontSize } from '@/shared/lib/responsive';
import { formatTwaAmount } from '@/shared/constants/adRewards';
import { paymentApi } from '@/shared/api/paymentApi';
import { AppAlert, useAppAlert } from '@/shared/ui/AppAlert';

// 1 EUR = 1 TWA, no bonus/cashback — what you pay is exactly what you get.
const AMOUNTS = [
  { value: 2.5,  popular: true },
  { value: 5,    popular: false },
  { value: 10,   popular: false },
  { value: 20,   popular: false },
  { value: 50,   popular: false },
];

const LABELS = {
  ru: {
    title: 'Купить TWA',
    currentBalance: 'Текущий баланс',
    balanceHint: 'Пополняйте баланс и получайте больше бонусов',
    chooseAmount: 'Выберите сумму',
    points: 'баллов',
    popular: 'Популярно',
    customAmount: 'Другая сумма',
    customSub: 'Введите вручную',
    customPlaceholder: 'Сумма в EUR',
    customApply: 'Купить',
    customCancel: 'Отмена',
    customError: 'Введите сумму больше 0',
    payMethod: 'Способ оплаты',
    cardName: 'Банковская карта',
    cardSub: 'Visa, Mastercard',
    button: 'Купить TWA',
    comingSoonTitle: 'Скоро',
    comingSoonMsg: 'Платёжная система скоро будет подключена. Следите за обновлениями!',
  },
  en: {
    title: 'Buy TWA',
    currentBalance: 'Current balance',
    balanceHint: 'Top up your balance and get more bonuses',
    chooseAmount: 'Choose amount',
    points: 'points',
    popular: 'Popular',
    customAmount: 'Custom amount',
    customSub: 'Enter manually',
    customPlaceholder: 'Amount in EUR',
    customApply: 'Buy',
    customCancel: 'Cancel',
    customError: 'Enter amount greater than 0',
    payMethod: 'Payment method',
    cardName: 'Bank card',
    cardSub: 'Visa, Mastercard',
    button: 'Buy TWA',
    comingSoonTitle: 'Coming Soon',
    comingSoonMsg: 'Payment system will be available soon. Stay tuned!',
  },
  uk: {
    title: 'Купити TWA',
    currentBalance: 'Поточний баланс',
    balanceHint: 'Поповнюйте баланс і отримуйте більше бонусів',
    chooseAmount: 'Оберіть суму',
    points: 'балів',
    popular: 'Популярно',
    customAmount: 'Інша сума',
    customSub: 'Введіть вручну',
    customPlaceholder: 'Сума в EUR',
    customApply: 'Купити',
    customCancel: 'Скасувати',
    customError: 'Введіть суму більше 0',
    payMethod: 'Спосіб оплати',
    cardName: 'Банківська картка',
    cardSub: 'Visa, Mastercard',
    button: 'Купити TWA',
    comingSoonTitle: 'Незабаром',
    comingSoonMsg: 'Платіжна система буде підключена незабаром. Стежте за оновленнями!',
  },
} as const;

export const TopUpScreen: React.FC = () => {
  // keep the bottom button above Android's nav bar (same fix as TourPayment)
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { language } = useLanguage();
  const { balance } = useBonus();
  const userBalance = balance?.available ?? 0;

  const [selectedAmount, setSelectedAmount] = useState(2.5);
  const [paying, setPaying] = useState(false);
  const [customModalVisible, setCustomModalVisible] = useState(false);
  const [customText, setCustomText] = useState('');
  const [barH, setBarH] = useState(0);
  const { showAlert, alertProps } = useAppAlert();
  const L = LABELS[language] ?? LABELS.ru;

  const selectedItem = AMOUNTS.find((a) => a.value === selectedAmount) ?? { value: selectedAmount, popular: false };

  // Accepts an explicit amount so the custom-amount modal can go straight to
  // payment on tap, instead of first setting selectedAmount (async state)
  // and relying on the separate bottom button on the next render.
  const handleTopUp = async (amountOverride?: number) => {
    const amount = amountOverride ?? selectedItem.value;
    setPaying(true);
    try {
      const wfpLang = language === 'uk' ? 'UA' : language === 'en' ? 'EN' : 'RU';
      const result = await paymentApi.createPayment({
        amount,
        currency: 'EUR',
        bonusPercent: 0,
        language: wfpLang,
      });
      console.log('[TopUp] backend response:', JSON.stringify(result));

      const paymentUrl = (result as any)?.paymentUrl ?? (result as any)?.url;
      const orderReference = (result as any)?.orderReference ?? (result as any)?.orderRef ?? (result as any)?.order_reference;

      if (!paymentUrl) {
        showAlert('Ошибка', `Нет paymentUrl. Ответ бэка:\n${JSON.stringify(result)}`, [{ text: 'OK' }]);
        return;
      }

      navigation.navigate('PaymentWebView', {
        paymentUrl,
        orderReference: orderReference ?? '',
      });
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        String(err);
      showAlert('Ошибка', `${err?.response?.status ?? ''} ${msg}`, [{ text: 'OK' }]);
    } finally {
      setPaying(false);
    }
  };

  // Custom amount goes straight to payment on submit — no separate "apply
  // then press the bottom button" step.
  const submitCustomAmount = async () => {
    const val = parseFloat(customText.replace(',', '.'));
    if (!(val > 0)) {
      showAlert('', L.customError);
      return;
    }
    setSelectedAmount(val);
    setCustomModalVisible(false);
    await handleTopUp(val);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AirplaneBackground />

      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <ArrowLeft size={22} color="#1E293B" strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{L.title}</Text>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => showAlert(L.comingSoonTitle, L.comingSoonMsg)}>
          <HelpCircle size={22} color="#0B6FEC" strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* ── Balance Card ── */}
        <ImageBackground
          source={require('../../../assets/mockup/buytwa_hero_v2.png')}
          style={styles.balanceCard}
          imageStyle={styles.balanceCardImage}>
          <Text style={styles.balanceLabelAbs}>{L.currentBalance}</Text>
          <View style={styles.balanceAmountAbs}>
            <Text style={styles.balanceAmount}>
              {formatTwaAmount(userBalance).replace(/\sTWA$/, '')}
            </Text>
            <Text style={styles.balanceUnit}>TWA</Text>
          </View>
          <Text style={styles.balanceHintAbs}>{L.balanceHint}</Text>
        </ImageBackground>

        {/* ── Amount Selection ── */}
        <Text style={styles.sectionTitle}>{L.chooseAmount}</Text>
        <View style={styles.amountsGrid}>
          {AMOUNTS.map((item) => {
            const isSelected = selectedAmount === item.value;
            return (
              <TouchableOpacity
                key={item.value}
                style={[
                  styles.amountCard,
                  isSelected && styles.amountCardSelected,
                  item.popular && styles.amountCardWithRibbon,
                ]}
                activeOpacity={0.75}
                onPress={() => setSelectedAmount(item.value)}>
                {item.popular && (
                  <LinearGradient
                    colors={['#0B6FEC', '#3FA9FF']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.popularBadge}>
                    <Text style={styles.popularText}>⭐ {L.popular}</Text>
                  </LinearGradient>
                )}
                <LinearGradient
                  colors={['#FFC978', '#F59E3C']}
                  start={{ x: 0.2, y: 0 }}
                  end={{ x: 0.8, y: 1 }}
                  style={styles.planeBadge}>
                  <Text style={styles.planeIcon}>✈</Text>
                </LinearGradient>
                <Text style={[styles.amountValue, isSelected && styles.amountValueSelected]}>
                  {item.value.toFixed(2)}
                </Text>
                <Text style={styles.amountUnit}>TWA</Text>
                <View style={[styles.pricePill, isSelected && styles.pricePillSelected]}>
                  <Text style={[styles.eurPrice, isSelected && styles.eurPriceSelected]}>
                    €{item.value.toFixed(2)}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}

          {/* Custom amount card */}
          <TouchableOpacity
            style={[
              styles.amountCard,
              styles.customCard,
              !AMOUNTS.some(a => a.value === selectedAmount) && styles.amountCardSelected,
            ]}
            activeOpacity={0.75}
            onPress={() => { setCustomText(''); setCustomModalVisible(true); }}>
            <View style={styles.customIcon}>
              <Text style={styles.customIconText}>✏️</Text>
            </View>
            <Text style={styles.customAmountTitle}>{L.customAmount}</Text>
            <Text style={styles.customAmountSub}>{L.customSub}</Text>
          </TouchableOpacity>
        </View>

        {/* ── Payment Method ── */}
        <Text style={styles.sectionTitle}>{L.payMethod}</Text>
        <View style={styles.paymentCard}>
          <View style={styles.paymentRow}>
            <View style={styles.paymentIconBox}>
              <CreditCard size={wp(22)} color="#0B6FEC" strokeWidth={2} />
            </View>
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentName}>{L.cardName}</Text>
              <Text style={styles.paymentSub}>{L.cardSub}</Text>
            </View>
            <View style={styles.checkCircle}>
              <Check size={wp(14)} color="#FFFFFF" strokeWidth={3} />
            </View>
          </View>
        </View>

        {/* room for the bottom bar, measured: it grows by Android's nav bar,
            and a fixed spacer left the payment card under the button (David, 16.11) */}
        <View style={{ height: Math.max(hp(100), barH + hp(16)) }} />
      </ScrollView>

      {/* ── Custom Amount Modal ── */}
      <Modal
        visible={customModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCustomModalVisible(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFillObject}
            activeOpacity={1}
            onPress={() => setCustomModalVisible(false)}
          />
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>{L.customAmount}</Text>
            <View style={styles.modalInputRow}>
              <Text style={styles.modalCurrency}>€</Text>
              <TextInput
                style={styles.modalInput}
                value={customText}
                onChangeText={setCustomText}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor="#94A3B8"
                autoFocus
                returnKeyType="done"
                onSubmitEditing={() => void submitCustomAmount()}
              />
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setCustomModalVisible(false)}>
                <Text style={styles.modalCancelText}>{L.customCancel}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalApplyBtn}
                onPress={() => void submitCustomAmount()}>
                <Text style={styles.modalApplyText}>{L.customApply}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ── Bottom Button ── */}
      <View
        style={[styles.bottomBar, { paddingBottom: hp(16) + insets.bottom }]}
        onLayout={(e) => setBarH(e.nativeEvent.layout.height)}>
        <TouchableOpacity
          style={[styles.topUpBtn, paying && styles.topUpBtnDisabled]}
          activeOpacity={0.85}
          disabled={paying}
          onPress={() => void handleTopUp()}>
          <LinearGradient
            colors={['#3FA9FF', '#073E96']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.topUpBtnGradient}>
            {paying ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <ShoppingCart size={wp(19)} color="#FFFFFF" strokeWidth={2.2} />
                <Text style={styles.topUpBtnText}>{L.button}</Text>
                <ArrowRight size={wp(19)} color="#FFFFFF" strokeWidth={2.4} />
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <AppAlert {...alertProps} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  // ── Header ──
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(16),
    paddingVertical: hp(14),
  },
  iconBtn: {
    width: wp(40),
    height: wp(40),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: wp(20),
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    fontSize: fontSize(18),
    fontWeight: '700',
    color: '#1E293B',
  },

  scroll: {
    paddingHorizontal: wp(16),
    paddingTop: hp(4),
  },

  // ── Balance Card ──
  // Text sits over fixed spots baked into buytwa_hero_v2.png itself (the
  // little arrow/bar/gift marks) — positions measured directly off that art,
  // matched 1:1 against the approved mockup (https://claude.ai/artifact/UEPnurYQebvKGtJBmkyfn7).
  balanceCard: {
    aspectRatio: 1515 / 890,
    width: '100%',
    borderRadius: wp(20),
    marginBottom: hp(24),
    shadowColor: '#0B6FEC',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    overflow: 'hidden',
  },
  balanceCardImage: { borderRadius: wp(20) },
  balanceLabelAbs: {
    position: 'absolute',
    left: '15.5%',
    top: '9%',
    fontSize: fontSize(14.5),
    fontWeight: '700',
    color: '#FFFFFF',
    textShadowColor: 'rgba(5,40,90,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  balanceAmountAbs: {
    position: 'absolute',
    left: '13.7%',
    top: '30%',
  },
  balanceAmount: {
    fontSize: fontSize(33),
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: fontSize(35),
    textShadowColor: 'rgba(5,40,90,0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  balanceUnit: {
    fontSize: fontSize(17),
    fontWeight: '800',
    color: '#FFD700',
    marginTop: hp(2),
    textShadowColor: 'rgba(5,40,90,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  balanceHintAbs: {
    position: 'absolute',
    left: '19%',
    top: '67%',
    width: '45%',
    fontSize: fontSize(11),
    fontWeight: '500',
    lineHeight: fontSize(15),
    color: 'rgba(255,255,255,0.92)',
    textShadowColor: 'rgba(5,40,90,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },

  // ── Section Title ──
  sectionTitle: {
    fontSize: fontSize(18),
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: hp(14),
  },

  // ── Amounts Grid ──
  amountsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp(10),
    marginBottom: hp(24),
  },
  amountCard: {
    width: '30%',
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: wp(16),
    paddingVertical: hp(14),
    paddingHorizontal: wp(6),
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E1E9F5',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    minWidth: '28%',
    maxWidth: '32%',
    overflow: 'hidden',
  },
  amountCardWithRibbon: {
    paddingTop: hp(26),
  },
  amountCardSelected: {
    borderColor: '#28C2F2',
    backgroundColor: '#F2FAFF',
  },
  popularBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: wp(14),
    borderTopRightRadius: wp(14),
    paddingVertical: hp(4),
    alignItems: 'center',
  },
  popularText: {
    fontSize: fontSize(10),
    fontWeight: '700',
    color: '#FFFFFF',
  },
  planeBadge: {
    width: wp(38),
    height: wp(38),
    borderRadius: wp(19),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(7),
  },
  planeIcon: {
    fontSize: fontSize(16),
    color: '#FFFFFF',
  },
  amountValue: {
    fontSize: fontSize(19),
    fontWeight: '700',
    color: '#0F2647',
    marginBottom: hp(1),
  },
  amountValueSelected: {
    color: '#0B6FEC',
  },
  amountUnit: {
    fontSize: fontSize(11),
    color: '#6B7A99',
    marginBottom: hp(9),
  },
  pricePill: {
    width: '100%',
    borderRadius: 999,
    paddingVertical: hp(5),
    alignItems: 'center',
    backgroundColor: '#E9F3FE',
  },
  pricePillSelected: {
    backgroundColor: '#0B6FEC',
  },
  eurPrice: {
    fontSize: fontSize(12),
    fontWeight: '700',
    color: '#9FACC4',
  },
  eurPriceSelected: {
    color: '#FFFFFF',
  },
  // Custom amount
  customCard: {
    justifyContent: 'center',
  },
  customIcon: {
    width: wp(38),
    height: wp(38),
    borderRadius: wp(19),
    backgroundColor: '#DCEEFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(7),
  },
  customIconText: {
    fontSize: fontSize(18),
  },
  customAmountTitle: {
    fontSize: fontSize(13),
    fontWeight: '700',
    color: '#0F2647',
    textAlign: 'center',
    marginBottom: hp(2),
  },
  customAmountSub: {
    fontSize: fontSize(10.5),
    color: '#9FACC4',
    textAlign: 'center',
  },

  // ── Payment Method ──
  paymentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp(16),
    paddingVertical: hp(4),
    marginBottom: hp(12),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(16),
    paddingVertical: hp(14),
  },
  paymentIconBox: {
    width: wp(44),
    height: wp(44),
    borderRadius: wp(12),
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: wp(14),
  },
  paymentInfo: {
    flex: 1,
  },
  paymentName: {
    fontSize: fontSize(15),
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: hp(2),
  },
  paymentSub: {
    fontSize: fontSize(13),
    color: '#94A3B8',
  },
  checkCircle: {
    width: wp(26),
    height: wp(26),
    borderRadius: wp(13),
    backgroundColor: '#0B6FEC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Bottom Button ──
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: wp(16),
    paddingTop: hp(16),
    paddingBottom: hp(16),
    backgroundColor: '#EFF5FC',
  },
  topUpBtn: {
    borderRadius: wp(18),
    shadowColor: '#073E96',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
    overflow: 'hidden',
  },
  topUpBtnGradient: {
    paddingVertical: hp(17),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(10),
  },
  topUpBtnText: {
    fontSize: fontSize(16),
    fontWeight: '700',
    color: '#FFFFFF',
  },
  topUpBtnDisabled: {
    opacity: 0.7,
  },

  // ── Custom Amount Modal ──
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(24),
  },
  modalBox: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: wp(20),
    padding: wp(24),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 12,
  },
  modalTitle: {
    fontSize: fontSize(18),
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: hp(16),
    textAlign: 'center',
  },
  modalInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: wp(12),
    borderWidth: 2,
    borderColor: '#0B6FEC',
    paddingHorizontal: wp(16),
    marginBottom: hp(20),
  },
  modalCurrency: {
    fontSize: fontSize(22),
    fontWeight: '700',
    color: '#0B6FEC',
    marginRight: wp(8),
  },
  modalInput: {
    flex: 1,
    fontSize: fontSize(24),
    fontWeight: '700',
    color: '#1E293B',
    paddingVertical: hp(14),
  },
  modalButtons: {
    flexDirection: 'row',
    gap: wp(12),
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: hp(14),
    borderRadius: wp(12),
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: fontSize(15),
    fontWeight: '600',
    color: '#64748B',
  },
  modalApplyBtn: {
    flex: 1,
    paddingVertical: hp(14),
    borderRadius: wp(12),
    backgroundColor: '#0B6FEC',
    alignItems: 'center',
    shadowColor: '#073E96',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  modalApplyText: {
    fontSize: fontSize(15),
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
