import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight, Search, Calendar, Info, Wifi } from 'lucide-react-native';
import { wp, hp, fontSize } from '@/shared/lib/responsive';
import { AspectBox } from '@/shared/ui/AspectBox';
import type { EsimApi, EsimCatalog, EsimKind, EsimPlan } from '../api/esimApi';

export type EsimLang = 'ru' | 'en' | 'uk';

const BG = require('../../../../assets/sim-fon.png');
const HEADER_ART = require('../../../../assets/sim-header.png');
const HEADER_AR = 2172 / 724;

const COPY: Record<
  EsimLang,
  {
    title: string;
    internetLine1: string;
    internetLine2: string;
    searchPlaceholder: string;
    tabCountries: string;
    tabRegions: string;
    tabGlobal: string;
    popular: string;
    popularDestinations: string;
    seeAll: string;
    tariffsFor: string;
    featureInternet: string;
    featureInstant: string;
    featureNoRoaming: string;
    days: string;
    buy: string;
    howTitle: string;
    howText: string;
    comingSoon: string;
    loading: string;
    error: string;
  }
> = {
  ru: {
    title: 'eSIM — Тарифы',
    internetLine1: 'Интернет',
    internetLine2: 'везде в мире',
    searchPlaceholder: 'Выберите страну или регион',
    tabCountries: 'Страны',
    tabRegions: 'Регионы',
    tabGlobal: 'Глобальный',
    popular: 'Популярный',
    popularDestinations: 'Популярные направления',
    seeAll: 'Смотреть все',
    tariffsFor: 'Тарифы для',
    featureInternet: 'Интернет 4G/5G',
    featureInstant: 'Мгновенная активация',
    featureNoRoaming: 'Без роуминга',
    days: 'дней',
    buy: 'Купить',
    howTitle: 'Как это работает?',
    howText: 'Купите тариф, получите eSIM и активируйте за 1 минуту — всё прямо в приложении!',
    comingSoon: 'Скоро здесь появятся региональные и глобальные тарифы',
    loading: 'Загрузка тарифов…',
    error: 'Не удалось загрузить тарифы',
  },
  en: {
    title: 'eSIM — Plans',
    internetLine1: 'Internet',
    internetLine2: 'anywhere in the world',
    searchPlaceholder: 'Choose a country or region',
    tabCountries: 'Countries',
    tabRegions: 'Regions',
    tabGlobal: 'Global',
    popular: 'Popular',
    popularDestinations: 'Popular destinations',
    seeAll: 'See all',
    tariffsFor: 'Plans for',
    featureInternet: '4G/5G internet',
    featureInstant: 'Instant activation',
    featureNoRoaming: 'No roaming',
    days: 'days',
    buy: 'Buy',
    howTitle: 'How does it work?',
    howText: 'Buy a plan, get your eSIM and activate it in 1 minute — right in the app!',
    comingSoon: 'Regional and global plans are coming soon',
    loading: 'Loading plans…',
    error: 'Could not load plans',
  },
  uk: {
    title: 'eSIM — Тарифи',
    internetLine1: 'Інтернет',
    internetLine2: 'у всьому світі',
    searchPlaceholder: 'Виберіть країну або регіон',
    tabCountries: 'Країни',
    tabRegions: 'Регіони',
    tabGlobal: 'Глобальний',
    popular: 'Популярний',
    popularDestinations: 'Популярні напрямки',
    seeAll: 'Дивитись усі',
    tariffsFor: 'Тарифи для',
    featureInternet: 'Інтернет 4G/5G',
    featureInstant: 'Миттєва активація',
    featureNoRoaming: 'Без роумінгу',
    days: 'днів',
    buy: 'Купити',
    howTitle: 'Як це працює?',
    howText: 'Купіть тариф, отримайте eSIM і активуйте за 1 хвилину — просто в додатку!',
    comingSoon: "Регіональні та глобальні тарифи з'являться незабаром",
    loading: 'Завантаження тарифів…',
    error: 'Не вдалося завантажити тарифи',
  },
};

const ACCENTS = ['#2563EB', '#7C3AED', '#EA580C', '#059669', '#DB2777'];

function formatTwa(n: number) {
  return n.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function EsimView({
  api,
  lang,
  onBack,
  onBuy,
}: {
  api: EsimApi;
  lang: EsimLang;
  onBack: () => void;
  onBuy: (plan: EsimPlan) => void;
}) {
  const c = COPY[lang];
  const [catalog, setCatalog] = useState<EsimCatalog | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [kind, setKind] = useState<EsimKind>('country');
  const [activeId, setActiveId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setState('loading');
    try {
      const data = await api.getCatalog();
      setCatalog(data);
      setActiveId((prev) => prev ?? data.destinations.find((d) => d.kind === 'country')?.id ?? null);
      setState('ok');
    } catch {
      setState('error');
    }
  }, [api]);

  useEffect(() => {
    void load();
  }, [load]);

  const destinations = (catalog?.destinations ?? []).filter((d) => d.kind === 'country');
  const activeDestination = destinations.find((d) => d.id === activeId) ?? destinations[0];
  const plans = (catalog?.plans ?? []).filter((p) => p.destinationId === activeDestination?.id);

  return (
    <ImageBackground source={BG} style={styles.fill} resizeMode="cover">
      <SafeAreaView style={styles.fill} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Header */}
          <View style={styles.header}>
            <Pressable onPress={onBack} hitSlop={10} style={styles.hbtn} accessibilityLabel="Назад">
              <ChevronLeft size={wp(20)} color="#0F172A" strokeWidth={2.5} />
            </Pressable>
            <View style={styles.titleRow}>
              <Wifi size={wp(18)} color="#0F172A" strokeWidth={2.4} />
              <Text style={styles.title}>{c.title}</Text>
            </View>
            <View style={{ width: wp(38) }} />
          </View>

          {/* Promo banner */}
          <AspectBox ar={HEADER_AR} style={styles.banner}>
            {({ w, h }) => (
              <>
                <Image source={HEADER_ART} style={{ width: w, height: h }} resizeMode="contain" />
                <View style={styles.bannerText}>
                  <Text style={styles.bannerLine1} numberOfLines={1}>
                    {c.internetLine1}
                  </Text>
                  <Text style={styles.bannerLine2} numberOfLines={1}>
                    {c.internetLine2}
                  </Text>
                </View>
              </>
            )}
          </AspectBox>

          {/* Search */}
          <View style={styles.search}>
            <Search size={wp(18)} color="#94A3B8" strokeWidth={2.2} />
            <TextInput
              style={styles.searchInput}
              placeholder={c.searchPlaceholder}
              placeholderTextColor="#94A3B8"
              editable={false}
            />
            <ChevronRight size={wp(16)} color="#94A3B8" strokeWidth={2.4} />
          </View>

          {/* Segmented control */}
          <View style={styles.tabs}>
            {(['country', 'region', 'global'] as EsimKind[]).map((k) => (
              <Pressable
                key={k}
                onPress={() => setKind(k)}
                style={[styles.tab, kind === k && styles.tabOn]}>
                <Text style={[styles.tabText, kind === k && styles.tabTextOn]}>
                  {k === 'country' ? c.tabCountries : k === 'region' ? c.tabRegions : c.tabGlobal}
                </Text>
              </Pressable>
            ))}
          </View>

          {state === 'loading' && !catalog ? (
            <View style={styles.center}>
              <ActivityIndicator color="#2563EB" size="large" />
              <Text style={styles.centerText}>{c.loading}</Text>
            </View>
          ) : state === 'error' ? (
            <View style={styles.center}>
              <Text style={styles.centerText}>{c.error}</Text>
            </View>
          ) : kind !== 'country' ? (
            <View style={styles.center}>
              <Text style={styles.centerText}>{c.comingSoon}</Text>
            </View>
          ) : (
            <>
              {/* Popular destinations */}
              <View style={styles.sectionRow}>
                <Text style={styles.sectionTitle}>🔥 {c.popularDestinations}</Text>
                <View style={styles.seeAllRow}>
                  <Text style={styles.seeAllText}>{c.seeAll}</Text>
                  <ChevronRight size={wp(13)} color="#2563EB" strokeWidth={3} />
                </View>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.destRow}>
                {destinations.map((d, i) => (
                  <Pressable
                    key={d.id}
                    onPress={() => setActiveId(d.id)}
                    style={styles.destItem}
                    accessibilityLabel={d.name}>
                    <View
                      style={[
                        styles.destCircle,
                        { backgroundColor: ACCENTS[i % ACCENTS.length] + '22' },
                        d.id === activeDestination?.id && styles.destCircleOn,
                      ]}>
                      <Text style={styles.destFlag}>{d.flag}</Text>
                    </View>
                    <Text style={styles.destName} numberOfLines={1}>
                      {d.name}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              {/* Tariffs */}
              {activeDestination && (
                <>
                  <Text style={styles.sectionTitle}>
                    📶 {c.tariffsFor} {activeDestination.name} {activeDestination.flag}
                  </Text>
                  <View style={styles.plans}>
                    {plans.map((p, i) => {
                      const accent = ACCENTS[i % ACCENTS.length];
                      return (
                        <View key={p.id} style={[styles.planCard, { backgroundColor: accent + '14' }]}>
                          {p.popular && (
                            <View style={styles.popularBadge}>
                              <Text style={styles.popularBadgeText}>👑 {c.popular}</Text>
                            </View>
                          )}
                          <View style={styles.planRow}>
                            <View style={styles.planSizeBox}>
                              <Text style={[styles.planSize, { color: accent }]}>{p.sizeGb} ГБ</Text>
                              <View style={styles.planDaysRow}>
                                <Calendar size={wp(11)} color="#64748B" strokeWidth={2.2} />
                                <Text style={styles.planDays}>
                                  {p.days} {c.days}
                                </Text>
                              </View>
                            </View>
                            <View style={styles.planFeatures}>
                              <Text style={styles.planFeature}>✅ {c.featureInternet}</Text>
                              <Text style={styles.planFeature}>✅ {c.featureInstant}</Text>
                              <Text style={styles.planFeature}>✅ {c.featureNoRoaming}</Text>
                            </View>
                            <View style={styles.planBuyBox}>
                              <Text style={styles.planPrice}>{formatTwa(p.priceTwa)} TWA</Text>
                              <Pressable
                                onPress={() => onBuy(p)}
                                style={[styles.buyBtn, { backgroundColor: accent }]}>
                                <Text style={styles.buyBtnText}>{c.buy}</Text>
                                <ChevronRight size={wp(11)} color="#FFFFFF" strokeWidth={3} />
                              </Pressable>
                            </View>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </>
              )}
            </>
          )}

          {/* How it works */}
          <View style={styles.howCard}>
            <View style={styles.howIcon}>
              <Info size={wp(16)} color="#2563EB" strokeWidth={2.3} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.howTitle}>{c.howTitle}</Text>
              <Text style={styles.howText}>{c.howText}</Text>
            </View>
            <ChevronRight size={wp(15)} color="#94A3B8" strokeWidth={2.4} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: { paddingHorizontal: wp(16), paddingTop: hp(10), paddingBottom: hp(40) },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hbtn: {
    width: wp(38),
    height: wp(38),
    borderRadius: wp(19),
    backgroundColor: '#EEF2FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: wp(8) },
  title: { fontSize: fontSize(18), fontWeight: '900', color: '#0F172A' },
  banner: { width: '100%', position: 'relative', marginTop: hp(14) },
  bannerText: {
    position: 'absolute',
    left: '30%',
    top: '36%',
    width: '27%',
    height: '30%',
    justifyContent: 'center',
  },
  bannerLine1: { fontSize: fontSize(12), fontWeight: '700', color: '#FFFFFF' },
  bannerLine2: { fontSize: fontSize(12.5), fontWeight: '900', color: '#7DD3FC' },
  search: {
    marginTop: hp(14),
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(10),
    backgroundColor: '#FFFFFF',
    borderRadius: wp(16),
    paddingHorizontal: wp(14),
    paddingVertical: hp(2),
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  searchInput: { flex: 1, fontSize: fontSize(13.5), fontWeight: '600', color: '#334155' },
  tabs: { marginTop: hp(14), flexDirection: 'row', gap: wp(8) },
  tab: {
    flex: 1,
    paddingVertical: hp(10),
    borderRadius: 999,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  tabOn: { backgroundColor: '#2563EB' },
  tabText: { fontSize: fontSize(12.5), fontWeight: '800', color: '#64748B' },
  tabTextOn: { color: '#FFFFFF' },
  center: { paddingVertical: hp(40), alignItems: 'center', gap: hp(8) },
  centerText: {
    fontSize: fontSize(13),
    fontWeight: '600',
    color: '#334155',
    textAlign: 'center',
    paddingHorizontal: wp(24),
  },
  sectionRow: {
    marginTop: hp(22),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { marginTop: hp(22), fontSize: fontSize(15), fontWeight: '900', color: '#0F172A' },
  seeAllRow: { flexDirection: 'row', alignItems: 'center', gap: wp(3) },
  seeAllText: { fontSize: fontSize(12.5), fontWeight: '700', color: '#2563EB' },
  destRow: { marginTop: hp(12), gap: wp(10), paddingRight: wp(4) },
  destItem: { width: wp(62), alignItems: 'center' },
  destCircle: {
    width: wp(58),
    height: wp(58),
    borderRadius: wp(18),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  destCircleOn: { borderColor: '#2563EB' },
  destFlag: { fontSize: fontSize(24) },
  destName: { marginTop: hp(6), fontSize: fontSize(11), fontWeight: '800', color: '#1E293B' },
  plans: { marginTop: hp(12), gap: hp(12) },
  planCard: { position: 'relative', borderRadius: wp(18), padding: wp(14) },
  popularBadge: {
    position: 'absolute',
    right: wp(14),
    top: -hp(10),
    backgroundColor: '#F59E0B',
    borderRadius: 999,
    paddingHorizontal: wp(10),
    paddingVertical: hp(4),
    zIndex: 1,
  },
  popularBadgeText: { fontSize: fontSize(10), fontWeight: '900', color: '#78350F' },
  planRow: { flexDirection: 'row', alignItems: 'center', gap: wp(10) },
  planSizeBox: { minWidth: wp(56) },
  planSize: { fontSize: fontSize(19), fontWeight: '900' },
  planDaysRow: { marginTop: hp(4), flexDirection: 'row', alignItems: 'center', gap: wp(4) },
  planDays: { fontSize: fontSize(11), fontWeight: '700', color: '#64748B' },
  planFeatures: { flex: 1, gap: hp(4) },
  planFeature: { fontSize: fontSize(11), fontWeight: '700', color: '#334155' },
  planBuyBox: { alignItems: 'flex-end', gap: hp(8) },
  planPrice: { fontSize: fontSize(14.5), fontWeight: '900', color: '#0F172A' },
  buyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(4),
    borderRadius: 999,
    paddingHorizontal: wp(13),
    paddingVertical: hp(8),
  },
  buyBtnText: { fontSize: fontSize(12), fontWeight: '800', color: '#FFFFFF' },
  howCard: {
    marginTop: hp(18),
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(12),
    backgroundColor: '#EAF3FF',
    borderRadius: wp(16),
    padding: wp(14),
  },
  howIcon: {
    width: wp(34),
    height: wp(34),
    borderRadius: wp(17),
    backgroundColor: '#DCEBFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  howTitle: { fontSize: fontSize(13.5), fontWeight: '800', color: '#0F172A' },
  howText: { marginTop: hp(2), fontSize: fontSize(11.5), fontWeight: '600', color: '#64748B' },
});
