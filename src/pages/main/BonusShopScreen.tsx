import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage, useBonus } from '@/shared/lib/hooks';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/app/navigation/MainStack';
import { AirplaneBackground } from '@/shared/ui/AirplaneBackground';
import { ScreenErrorBoundary } from '@/shared/ui/ScreenErrorBoundary';
import { TwaRewardsGrid } from '@/features/twa-rewards/ui/TwaRewardsGrid';
import { MerchShowcase } from '@/features/twa-rewards/ui/MerchShowcase';
import { BeachBackground, ShopHeroArt } from '@/features/payments-ui/ui';
import { ArrowLeft, Gift, Map as MapIcon } from 'lucide-react-native';
import { AdBanner } from '@/features/ads/ui/AdBanner';
import { formatTwaAmount } from '@/shared/constants/adRewards';
import { wp, hp, fontSize } from '@/shared/lib/responsive';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// David's mockups 07.11 / 09.11: photo hero, two categories, merch teaser
const HERO_LABELS: Record<
  string,
  {
    title: string;
    highlight: string;
    subtitle: string;
    tours: string;
    souvenirs: string;
    rewards: string;
  }
> = {
  ru: {
    title: 'Применить бонусы TWA',
    highlight: 'на путешествия',
    subtitle: 'Выберите награду по душе',
    tours: 'Экскурсии',
    souvenirs: 'Сувениры',
    rewards: 'Доступные награды',
  },
  en: {
    title: 'Use TWA bonuses',
    highlight: 'for travel',
    subtitle: 'Choose a reward you love',
    tours: 'Excursions',
    souvenirs: 'Souvenirs',
    rewards: 'Available rewards',
  },
  uk: {
    title: 'Застосувати бонуси TWA',
    highlight: 'на подорожі',
    subtitle: 'Оберіть нагороду до душі',
    tours: 'Екскурсії',
    souvenirs: 'Сувеніри',
    rewards: 'Доступні нагороди',
  },
};

export const BonusShopScreen = () => (
  <ScreenErrorBoundary>
    <BonusShopScreenBody />
  </ScreenErrorBoundary>
);

const BonusShopScreenBody = () => {
  // the last card stays clear of Android's nav bar (edge-to-edge)
  const insets = useSafeAreaInsets();
  const { t, language } = useLanguage();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { balance, loading, fetchBalance } = useBonus();
  const userBalance = balance?.available ?? 0;

  useFocusEffect(
    useCallback(() => {
      void fetchBalance();
    }, [fetchBalance])
  );

  const hero = HERO_LABELS[language] ?? HERO_LABELS.ru;
  const merchLang = language === 'en' || language === 'uk' ? language : 'ru';
  const [tab, setTab] = useState<'tours' | 'souvenirs'>('tours');

  if (loading && !balance) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AirplaneBackground />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0EA5E9" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <BeachBackground />

      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={22} color="#1E293B" strokeWidth={2.5} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{t.bonusShop.title}</Text>

        <View style={styles.balanceChip}>
          <Text style={styles.balancePlane}>✈</Text>
          <Text style={styles.balanceText}>{formatTwaAmount(userBalance)}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
        contentContainerStyle={[styles.scroll, { paddingBottom: hp(16) + insets.bottom }]}>
        {/* ── Hero ── */}
        <View style={styles.hero}>
          <ShopHeroArt title={hero.title} subtitle={hero.subtitle} />
        </View>

        {/* ── Categories ── */}
        <View style={styles.tabs}>
          {(['tours', 'souvenirs'] as const).map((k) => {
            const on = tab === k;
            return (
              <TouchableOpacity
                key={k}
                activeOpacity={0.85}
                onPress={() => setTab(k)}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                style={[styles.tab, on && styles.tabOn]}>
                {k === 'tours' ? (
                  <MapIcon size={wp(18)} color={on ? '#FFFFFF' : '#0EA5E9'} strokeWidth={2.2} />
                ) : (
                  <Gift size={wp(18)} color={on ? '#FFFFFF' : '#0EA5E9'} strokeWidth={2.2} />
                )}
                <Text style={[styles.tabText, on && styles.tabTextOn]}>{hero[k]}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {tab === 'tours' ? (
          <>
            <Text style={styles.sectionTitle}>{hero.rewards}</Text>
            <View style={styles.gridSection}>
              <TwaRewardsGrid
                balance={userBalance}
                showTitle={false}
                onBalanceChange={() => void fetchBalance()}
              />
            </View>
            <View style={styles.merchSlot}>
              <MerchShowcase lang={merchLang} />
            </View>
          </>
        ) : (
          <View style={styles.merchSlot}>
            <MerchShowcase lang={merchLang} />
          </View>
        )}

        {/* ── Banner Ad ── */}
        <View style={styles.adSlot}>
          <AdBanner />
        </View>

        <View style={{ height: hp(40) }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#26A0FD', // the sky of the backdrop
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ── Header ──
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(16),
    paddingVertical: hp(14),
  },
  backButton: {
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
  // sits on the sky of the beach backdrop (Alex, 12.11)
  headerTitle: {
    fontSize: fontSize(18),
    fontWeight: '700',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 40, 110, 0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  balanceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: wp(12),
    paddingVertical: hp(8),
    borderRadius: wp(20),
    gap: wp(5),
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  balancePlane: {
    fontSize: fontSize(14),
    color: '#0EA5E9',
  },
  balanceText: {
    fontSize: fontSize(13),
    fontWeight: '700',
    color: '#0EA5E9',
  },

  // Without flex:1 here, the ScrollView sizes to its content instead of
  // being bounded by the remaining screen height — that's what made
  // scrolling unreliable ("works sometimes, not others").
  hero: { marginBottom: hp(14) },
  tabs: { flexDirection: 'row', gap: wp(10), marginBottom: hp(14) },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(8),
    paddingVertical: hp(11),
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D6E6FF',
  },
  // David 13.11: the app's light blue on every button
  tabOn: { backgroundColor: '#0EA5E9', borderColor: '#0EA5E9' },
  tabText: { fontSize: fontSize(14), fontWeight: '800', color: '#0EA5E9' },
  tabTextOn: { color: '#FFFFFF' },
  sectionTitle: {
    fontSize: fontSize(20),
    fontWeight: '900',
    color: '#0B2A6B',
    marginBottom: hp(10),
  },
  merchSlot: { marginTop: hp(16) },
  scrollView: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: wp(16),
    paddingTop: hp(4),
  },

  // ── Hero Card ──
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: wp(20),
    paddingVertical: hp(16),
    paddingHorizontal: wp(16),
    marginBottom: hp(24),
    gap: wp(12),
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  logoCircleOuter: {
    width: wp(60),
    height: wp(60),
    borderRadius: wp(30),
    backgroundColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  logoCircleInner: {
    width: wp(50),
    height: wp(50),
    borderRadius: wp(25),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoImage: {
    width: wp(40),
    height: wp(40),
  },
  heroText: {
    flex: 1,
  },
  heroTitle: {
    fontSize: fontSize(17),
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: hp(3),
  },
  heroSubtitle: {
    fontSize: fontSize(13),
    color: '#64748B',
    lineHeight: fontSize(18),
  },

  // ── Grid ──
  gridSection: {
    marginBottom: hp(8),
  },

  adSlot: {
    marginTop: hp(8),
    alignItems: 'center',
  },
});
