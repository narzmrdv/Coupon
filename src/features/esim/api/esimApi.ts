/**
 * "eSIM — Тарифы" (24.11): нет ни одного реального эндпоинта под это на
 * бэкенде — каталог стран/тарифов и покупка ещё не реализованы там вообще
 * (см. промпт для бэка). Пока отдаём статичный мок с той же формой данных,
 * которую в итоге должен прислать сервер — когда появится реальный
 * эндпоинт, меняется только тело getCatalog(), экран трогать не придётся.
 */

export type EsimKind = 'country' | 'region' | 'global';

export type EsimDestination = {
  id: string;
  name: string;
  flag: string;
  kind: EsimKind;
};

export type EsimPlan = {
  id: string;
  destinationId: string;
  sizeGb: number;
  days: number;
  priceTwa: number;
  popular: boolean;
};

export type EsimCatalog = {
  destinations: EsimDestination[];
  plans: EsimPlan[];
};

export type EsimApi = { getCatalog(): Promise<EsimCatalog> };

const MOCK_CATALOG: EsimCatalog = {
  destinations: [
    { id: 'tr', name: 'Турция', flag: '🇹🇷', kind: 'country' },
    { id: 'eg', name: 'Египет', flag: '🇪🇬', kind: 'country' },
    { id: 'ae', name: 'ОАЭ', flag: '🇦🇪', kind: 'country' },
    { id: 'gr', name: 'Греция', flag: '🇬🇷', kind: 'country' },
    { id: 'it', name: 'Италия', flag: '🇮🇹', kind: 'country' },
  ],
  plans: [
    { id: 'tr-3', destinationId: 'tr', sizeGb: 3, days: 7, priceTwa: 4.99, popular: false },
    { id: 'tr-10', destinationId: 'tr', sizeGb: 10, days: 15, priceTwa: 9.99, popular: true },
    { id: 'tr-20', destinationId: 'tr', sizeGb: 20, days: 30, priceTwa: 17.99, popular: false },
  ],
};

export const esimApi: EsimApi = {
  async getCatalog() {
    // TODO(backend): replace with a real request once the catalog endpoint
    // exists, e.g. apiClient.get<EsimCatalog>('/esim/catalog').
    return MOCK_CATALOG;
  },
};
