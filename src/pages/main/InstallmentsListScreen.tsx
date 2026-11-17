import React, { useCallback, useState } from 'react';
import {
  Image,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  CalendarClock,
  ChevronRight,
  CreditCard,
  PencilLine,
} from 'lucide-react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '@/app/navigation/MainStack';
import { installmentService } from '@/entities/installment/model/installmentService';
import { formatMoney } from '@/features/installment/lib/money';
import { useLanguage } from '@/shared/lib/hooks';
import type { Installment } from '@/shared/types/installment';
import {
  PAY_EMPTY_ART,
  PayWaves,
  PrimaryButton,
  SecondaryButton,
  SkyBackground,
} from '@/features/payments-ui/ui';
import { PLANE_PATH } from '@/shared/ui/three-d';
import Svg, { Path } from 'react-native-svg';
import { fontSize, hp, wp } from '@/shared/lib/responsive';
import { useTabBarSpace } from '@/shared/ui/TabBar/FloatingTab';
import { useScreenBusy } from '@/shared/ui/ScreenLoader/ScreenLoader';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'InstallmentsList'>;

export const InstallmentsListScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { t, language } = useLanguage();
  const copy = t.main.installment;
  const barSpace = useTabBarSpace(); // a small gap above the tab bar
  const { width: winW } = useWindowDimensions();
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [loading, setLoading] = useState(true);
  useScreenBusy(loading);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      void installmentService
        .getInstallments()
        .then((result) => {
          // Полностью выплаченные рассрочки не должны захламлять список —
          // как только последний платёж закрыт, она пропадает отсюда.
          if (active) setInstallments(result.filter((item) => item.status !== 'completed'));
        })
        .catch(() => {
          if (active) setInstallments([]);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }, [])
  );

  const locale = language === 'ru' ? 'ru-RU' : language === 'uk' ? 'uk-UA' : 'en-US';
  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(value));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* the empty state lays its waves itself, right under the card */}
      <SkyBackground waves={loading || installments.length > 0} />
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={styles.backButton}>
          <ArrowLeft size={wp(23)} color="#1E293B" strokeWidth={2.6} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{copy.installmentsTitle}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.addButtonContainer}>
        <PrimaryButton
          label={copy.payTourButton}
          icon={
            <Svg width={wp(26)} height={wp(26)} viewBox="0 0 24 24">
              <Path d={PLANE_PATH} fill="#FFFFFF" />
            </Svg>
          }
          onPress={() => navigation.navigate('TourPayment')}
        />
        <SecondaryButton
          label={copy.addInstallment}
          icon={<PencilLine size={wp(21)} color="#0EA5E9" strokeWidth={2.2} />}
          onPress={() => navigation.navigate('InstallmentCalculator')}
        />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#0EA5E9" />
        </View>
      ) : installments.length === 0 ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.emptyScroll}>
          {/* David's mockup 07.11 / 13.11: the picture right under the buttons,
              the card over its lower edge, the waves from the card down */}
          <Image
            source={PAY_EMPTY_ART.src}
            // explicit size: on Android a local image without a height
            // takes it from the file (748 dp) and came out blown up (16.11)
            style={[styles.emptyArt, { width: winW, height: winW / PAY_EMPTY_ART.ar }]}
            resizeMode="contain"
          />
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <CalendarClock size={36} color="#0EA5E9" strokeWidth={1.9} />
            </View>
            <Text style={styles.emptyTitle}>{copy.noInstallments}</Text>
            <Text style={styles.emptyText}>{copy.emptyInstallmentsDescription}</Text>
          </View>
          {/* «волны больше, чтобы до таблички доставало прямо» (David 13.11) */}
          <PayWaves style={[styles.emptyWaves, { minHeight: barSpace + hp(40) }]} />
        </ScrollView>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, { paddingBottom: barSpace + hp(16) }]}>
          {installments.map((installment) => {
            const paidCount = installment.payments.filter(
              (payment) => payment.status === 'paid'
            ).length;
            const nextPayment = installment.payments.find(
              (payment) => payment.status === 'overdue' || payment.status === 'pending'
            );

            return (
              <TouchableOpacity
                key={installment.id}
                accessibilityRole="button"
                activeOpacity={0.78}
                onPress={() =>
                  navigation.navigate('InstallmentSchedule', {
                    installmentId: installment.id,
                  })
                }
                style={styles.installmentCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardIcon}>
                    <CreditCard size={wp(20)} color="#0284C7" strokeWidth={2} />
                  </View>
                  <View style={styles.cardHeading}>
                    <Text style={styles.cardLabel}>{copy.totalAmount}</Text>
                    <Text style={styles.cardAmount}>
                      {formatMoney(installment.totalAmount, language)}
                    </Text>
                  </View>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>
                      {copy.installmentStatuses[installment.status]}
                    </Text>
                  </View>
                  <ChevronRight size={20} color="#94A3B8" />
                </View>

                <View style={styles.divider} />
                <View style={styles.metricsGrid}>
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>{copy.departureDate}</Text>
                    <Text style={styles.metricValue}>
                      {installment.tourDate ? formatDate(installment.tourDate) : copy.amountEmpty}
                    </Text>
                  </View>
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>{copy.surcharge}</Text>
                    <Text style={styles.metricValue}>{installment.surchargePercent}%</Text>
                  </View>
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>{copy.paidAmount}</Text>
                    <Text style={[styles.metricValue, styles.paidValue]}>
                      {formatMoney(installment.paidAmount, language)}
                    </Text>
                  </View>
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>{copy.remainingAmount}</Text>
                    <Text style={styles.metricValue}>
                      {formatMoney(installment.remainingAmount, language)}
                    </Text>
                  </View>
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>{copy.closedPayments}</Text>
                    <Text style={styles.metricValue}>{paidCount}</Text>
                  </View>
                  <View style={styles.metric}>
                    <Text style={styles.metricLabel}>{copy.remainingPayments}</Text>
                    <Text style={styles.metricValue}>
                      {installment.payments.length - paidCount}
                    </Text>
                  </View>
                </View>

                {nextPayment && (
                  <View style={styles.nextPayment}>
                    <CalendarClock size={wp(16)} color="#0284C7" strokeWidth={2} />
                    <Text style={styles.nextPaymentLabel}>{copy.nextPayment}</Text>
                    <Text style={styles.nextPaymentValue}>{formatDate(nextPayment.dueDate)}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF7FF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(16),
    paddingVertical: hp(12),
  },
  // header as on David's payments mockup: a white round back button with a
  // soft glow, the title bold navy and larger
  backButton: {
    width: wp(42),
    height: wp(42),
    borderRadius: wp(21),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    shadowColor: '#2F7BFF',
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    // David 17.11: in Home's scale, as the other tabs' titles
    fontSize: fontSize(19),
    fontWeight: '700',
    color: '#1E293B',
  },
  headerSpacer: { width: wp(42) },
  addButtonContainer: {
    paddingHorizontal: wp(16),
    paddingTop: hp(16),
    paddingBottom: hp(4),
    gap: hp(9),
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: wp(16), paddingBottom: hp(40), gap: hp(14) },
  // the cards a step smaller and lighter: they read as zoomed next to Home
  installmentCard: {
    padding: wp(14),
    borderRadius: wp(18),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.09,
    shadowRadius: 12,
    elevation: 3,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: wp(9) },
  cardIcon: {
    width: wp(38),
    height: wp(38),
    borderRadius: wp(12),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E0F2FE',
  },
  cardHeading: { flex: 1 },
  cardLabel: { fontSize: fontSize(11), color: '#64748B' },
  cardAmount: { marginTop: hp(1), fontSize: fontSize(17), fontWeight: '700', color: '#1E293B' },
  statusBadge: {
    paddingHorizontal: wp(9),
    paddingVertical: hp(5),
    borderRadius: wp(20),
    backgroundColor: '#DCFCE7',
  },
  statusText: { fontSize: fontSize(10), fontWeight: '700', color: '#15803D' },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: hp(11) },
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: hp(10) },
  metric: { width: '50%' },
  metricLabel: { fontSize: fontSize(11), color: '#64748B' },
  metricValue: { marginTop: hp(2), fontSize: fontSize(13), fontWeight: '600', color: '#334155' },
  paidValue: { color: '#16A34A' },
  nextPayment: {
    marginTop: hp(12),
    paddingHorizontal: wp(12),
    paddingVertical: wp(9),
    borderRadius: wp(12),
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(8),
    backgroundColor: '#F0F9FF',
  },
  nextPaymentLabel: { flex: 1, fontSize: fontSize(12), fontWeight: '600', color: '#0369A1' },
  nextPaymentValue: { fontSize: fontSize(12), fontWeight: '700', color: '#0C4A6E' },
  emptyScroll: { flexGrow: 1, paddingHorizontal: wp(16), paddingTop: 0 },
  // the waves go edge to edge and start just under the card's middle, so the
  // card stands in them as on the mockup
  emptyWaves: { marginHorizontal: -wp(16), marginTop: -wp(56), zIndex: 0 },
  // full width, its faded sky under the buttons: no gap between them
  // full screen width, centred over the padded column: edge to edge
  emptyArt: { alignSelf: 'center', marginTop: -wp(8) },
  emptyArtImage: { borderRadius: wp(24) },
  emptyArtBadge: {
    padding: wp(14),
    borderRadius: wp(28),
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.9)',
  },
  emptyState: {
    marginTop: -wp(26),
    zIndex: 1,
    alignItems: 'center',
    paddingHorizontal: wp(20),
    paddingTop: 0,
    paddingBottom: hp(22),
    borderRadius: wp(24),
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    shadowColor: '#1D6FE0',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  // stands on the card's top edge, half above it (mockup)
  emptyIcon: {
    width: wp(66),
    height: wp(66),
    marginTop: -wp(33),
    borderRadius: wp(20),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E6F2FF',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#1D6FE0',
    shadowOpacity: 0.16,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  emptyTitle: {
    marginTop: hp(12),
    textAlign: 'center',
    fontSize: fontSize(19),
    fontWeight: '800',
    color: '#1E293B',
  },
  emptyText: {
    marginTop: hp(6),
    textAlign: 'center',
    fontSize: fontSize(14),
    lineHeight: fontSize(20),
    color: '#475569',
  },
});
