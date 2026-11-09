/**
 * Prize wheel ("Колесо удачи") — sector list, odds and copy.
 *
 * Order = clockwise from the top pointer, exactly as on David's artwork:
 * Hotel 7 days at the top, then 1 TWA, 0.01 TWA, 5 TWA, Tour, Excursion,
 * Gift, Free spin, Empty.
 *
 * The odds live here only to be SHOWN (the "Шансы" list) and for the web
 * preview. The real draw happens on the server — the app never decides
 * what was won, it only animates to the sector the server returned.
 * Keep `weight` in sync with the server table (server/wheel/prizes.ts).
 */

export type Lang = 'ru' | 'uk' | 'en';

export type PrizeKind =
  /** TWA credited to the balance immediately. */
  | 'twa'
  /** One more spin for free, credited immediately. */
  | 'free_spin'
  /** Nothing won. */
  | 'empty'
  /** Hotel / tour / excursion / gift — a promo code, redeemed via chat. */
  | 'promo';

export type SectorId =
  'hotel7' | 'twa1' | 'twa001' | 'twa5' | 'tour3' | 'excursion' | 'gift' | 'free_spin' | 'empty';

export type Sector = {
  id: SectorId;
  kind: PrizeKind;
  /** TWA amount for kind === 'twa'. */
  amount?: number;
  /** Probability weight out of WEIGHT_TOTAL (1e9 → 0.000001% = 10). */
  weight: number;
  /** Two gradient stops, top → bottom of the wedge. */
  colors: [string, string];
  /** Label colour — dark on the yellow wedge, white elsewhere. */
  ink: string;
  /** Wedge label, one entry per line. A bare "3%" line is drawn big and yellow. */
  label: Record<Lang, string[]>;
  /** Full prize name for the result card and the chat message. */
  title: Record<Lang, string>;
};

export const WEIGHT_TOTAL = 1_000_000_000;
export const SPIN_PRICE = 0.01;
/** Never more empty slots in a row than this (server rule, server/wheel prizes.ts). */
export const MAX_EMPTY_STREAK = 3;

export const SECTORS: Sector[] = [
  {
    id: 'hotel7',
    kind: 'promo',
    weight: 6_452, // real ≈ 0.001% with MAX_EMPTY_STREAK
    colors: ['#1E63D6', '#0A2E86'],
    ink: '#FFFFFF',
    label: { ru: ['ОТЕЛЬ', 'НА 7 ДНЕЙ'], uk: ['ГОТЕЛЬ', 'НА 7 ДНІВ'], en: ['HOTEL', '7 DAYS'] },
    title: { ru: 'Отель на 7 дней', uk: 'Готель на 7 днів', en: 'Hotel for 7 days' },
  },
  {
    id: 'twa1',
    kind: 'twa',
    amount: 1,
    weight: 1_290_378, // real ≈ 0.2% with MAX_EMPTY_STREAK
    colors: ['#9B3CF0', '#5A16B8'],
    ink: '#FFFFFF',
    label: { ru: ['1 TWA'], uk: ['1 TWA'], en: ['1 TWA'] },
    title: { ru: '1 TWA', uk: '1 TWA', en: '1 TWA' },
  },
  {
    id: 'twa001',
    kind: 'twa',
    amount: 0.01,
    weight: 161_297_273, // real ≈ 25% with MAX_EMPTY_STREAK
    colors: ['#FFD84A', '#F5A300'],
    ink: '#1B1300',
    label: { ru: ['0.01 TWA'], uk: ['0.01 TWA'], en: ['0.01 TWA'] },
    title: { ru: '0.01 TWA', uk: '0.01 TWA', en: '0.01 TWA' },
  },
  {
    id: 'twa5',
    kind: 'twa',
    amount: 5,
    weight: 258_076, // real ≈ 0.04% with MAX_EMPTY_STREAK
    colors: ['#3CC43F', '#137A1F'],
    ink: '#FFFFFF',
    label: { ru: ['5 TWA'], uk: ['5 TWA'], en: ['5 TWA'] },
    title: { ru: '5 TWA', uk: '5 TWA', en: '5 TWA' },
  },
  {
    id: 'tour3',
    kind: 'promo',
    weight: 645_189, // real ≈ 0.1% with MAX_EMPTY_STREAK
    colors: ['#1AA39B', '#0B5E63'],
    ink: '#FFFFFF',
    label: {
      ru: ['ТУР', 'СО СКИДКОЙ', '3%'],
      uk: ['ТУР', 'ЗІ ЗНИЖКОЮ', '3%'],
      en: ['TOUR', 'DISCOUNT', '3%'],
    },
    title: { ru: 'Тур со скидкой 3%', uk: 'Тур зі знижкою 3%', en: 'Tour with 3% off' },
  },
  {
    id: 'excursion',
    kind: 'promo',
    weight: 193_557, // real ≈ 0.03% with MAX_EMPTY_STREAK
    colors: ['#F2313B', '#A80F1C'],
    ink: '#FFFFFF',
    label: { ru: ['ЭКСКУРСИЯ'], uk: ['ЕКСКУРСІЯ'], en: ['EXCURSION'] },
    title: { ru: 'Экскурсия', uk: 'Екскурсія', en: 'Excursion' },
  },
  {
    // id stays 'gift' (server records and promo history use it); since 09.11
    // this wedge is 0.02 TWA on a gold field, like 0.01 TWA
    id: 'gift',
    kind: 'twa',
    amount: 0.02,
    weight: 12_903_782, // real ≈ 2% with MAX_EMPTY_STREAK
    colors: ['#FFD54A', '#F59E0B'],
    ink: '#3A2400',
    label: { ru: ['0.02 TWA'], uk: ['0.02 TWA'], en: ['0.02 TWA'] },
    title: { ru: '0.02 TWA', uk: '0.02 TWA', en: '0.02 TWA' },
  },
  {
    id: 'free_spin',
    kind: 'free_spin',
    weight: 51_615_127, // real ≈ 8% with MAX_EMPTY_STREAK
    colors: ['#8A3FF2', '#4B1BAE'],
    ink: '#FFFFFF',
    label: {
      ru: ['БЕСПЛАТНАЯ', 'ПРОКРУТКА'],
      uk: ['БЕЗКОШТОВНА', 'ПРОКРУТКА'],
      en: ['FREE', 'SPIN'],
    },
    title: { ru: 'Бесплатная прокрутка', uk: 'Безкоштовна прокрутка', en: 'Free spin' },
  },
  {
    id: 'empty',
    kind: 'empty',
    weight: 771_790_166, // real ≈ 64.6% with MAX_EMPTY_STREAK
    colors: ['#FFFFFF', '#E6E1D8'],
    ink: '#15204A',
    label: { ru: ['КРУТИ', 'ЕЩЁ'], uk: ['КРУТИ', 'ЩЕ'], en: ['SPIN', 'AGAIN'] },
    title: { ru: 'Крути ещё', uk: 'Крути ще', en: 'Spin again' },
  },
];

export const SECTOR_ANGLE = 360 / SECTORS.length;

export function sectorIndex(id: SectorId): number {
  return SECTORS.findIndex((s) => s.id === id);
}

/** "0,01%" style label for the odds list. */
export function chanceLabel(weight: number, lang: Lang): string {
  const pct = (weight / WEIGHT_TOTAL) * 100;
  const digits = pct >= 1 ? 2 : Math.min(8, Math.max(2, Math.ceil(-Math.log10(pct)) + 1));
  const s = pct.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU', {
    maximumFractionDigits: digits,
  });
  return `${s}%`;
}

/** Self-check: weights must add up to exactly WEIGHT_TOTAL. */
export const WEIGHTS_OK = SECTORS.reduce((a, s) => a + s.weight, 0) === WEIGHT_TOTAL;
