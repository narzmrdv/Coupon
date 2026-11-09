import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Briefcase, Coffee, PenLine, Shirt, Sparkles } from 'lucide-react-native';
import { wp, hp, fontSize } from '@/shared/lib/responsive';

/**
 * TWA merch teaser (David, 07.11: "промо акции или наша сетка продуктов:
 * худи, футболка, ручка, кружка, чемодан"). The items are not in the catalog
 * yet, so they are shown as "coming soon", never as something to buy.
 */
export type MerchLang = 'ru' | 'en' | 'uk';

const COPY: Record<MerchLang, { title: string; text: string; soon: string; items: string[] }> = {
  ru: {
    title: 'Мерч TWA',
    text: 'Фирменные вещи для путешествий скоро можно будет получить за бонусы TWA',
    soon: 'Скоро',
    items: ['Худи', 'Футболка', 'Ручка', 'Кружка', 'Чемодан'],
  },
  en: {
    title: 'TWA merch',
    text: 'Branded travel gear you will soon be able to get for TWA bonuses',
    soon: 'Soon',
    items: ['Hoodie', 'T-shirt', 'Pen', 'Mug', 'Suitcase'],
  },
  uk: {
    title: 'Мерч TWA',
    text: 'Фірмові речі для подорожей скоро можна буде отримати за бонуси TWA',
    soon: 'Скоро',
    items: ['Худі', 'Футболка', 'Ручка', 'Кружка', 'Валіза'],
  },
};

const TILES: { icon: React.ReactNode; colors: [string, string] }[] = [
  {
    icon: <Shirt size={wp(28)} color="#FFFFFF" strokeWidth={2} fill="rgba(255,255,255,0.25)" />,
    colors: ['#7C3AED', '#4F46E5'],
  },
  { icon: <Shirt size={wp(28)} color="#FFFFFF" strokeWidth={2} />, colors: ['#3B9BFF', '#1673E6'] },
  {
    icon: <PenLine size={wp(28)} color="#FFFFFF" strokeWidth={2} />,
    colors: ['#F59E0B', '#EA580C'],
  },
  {
    icon: <Coffee size={wp(28)} color="#FFFFFF" strokeWidth={2} />,
    colors: ['#EC4899', '#DB2777'],
  },
  {
    icon: <Briefcase size={wp(28)} color="#FFFFFF" strokeWidth={2} />,
    colors: ['#10B981', '#0D9488'],
  },
];

export function MerchShowcase({ lang }: { lang: MerchLang }) {
  const c = COPY[lang] ?? COPY.ru;
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Sparkles size={wp(20)} color="#F59E0B" fill="#FCD34D" strokeWidth={2} />
        <Text style={styles.title}>{c.title}</Text>
        <View style={styles.soon}>
          <Text style={styles.soonText}>{c.soon}</Text>
        </View>
      </View>
      <Text style={styles.text}>{c.text}</Text>
      <View style={styles.row}>
        {TILES.map((t, i) => (
          <View key={c.items[i]} style={styles.item}>
            <LinearGradient
              colors={t.colors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.tile}>
              {t.icon}
            </LinearGradient>
            <Text style={styles.itemText} numberOfLines={1} adjustsFontSizeToFit>
              {c.items[i]}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: wp(14),
    borderRadius: wp(22),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EEFF',
    shadowColor: '#1D6FE0',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: wp(6) },
  title: { flex: 1, fontSize: fontSize(18), fontWeight: '900', color: '#0B2A6B' },
  soon: {
    paddingHorizontal: wp(10),
    paddingVertical: hp(3),
    borderRadius: 999,
    backgroundColor: '#FFD43B',
  },
  soonText: { fontSize: fontSize(11.5), fontWeight: '900', color: '#3A2400' },
  text: { marginTop: hp(4), fontSize: fontSize(13), lineHeight: fontSize(18), color: '#475569' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: hp(12) },
  item: { width: '19%', alignItems: 'center', gap: hp(5) },
  tile: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: wp(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemText: { fontSize: fontSize(11.5), fontWeight: '700', color: '#0B2A6B' },
});
