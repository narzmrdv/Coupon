import { apiClient } from '@/shared/lib/api/apiClient';

/**
 * "Топ игроков" (David, 07.11): who won the most TWA on the prize wheel.
 *
 *   GET /wheel/top?period=month|all → { period, top: TopRow[], me: TopRow | null }
 *
 * Real totals from wheel_spins; names are the same masked names as in the
 * winners feed ("Олена К."), user ids never leave the server.
 */
export type TopPeriod = 'month' | 'all';

export type TopRow = {
  place: number;
  name: string;
  /** TWA won on the wheel in the period. */
  total: number;
  wins: number;
  /** This row is the caller. */
  me: boolean;
  /** The player's own photo, stored server-side — visible to everyone in the ranking, not just the caller. */
  avatarUrl?: string | null;
  /**
   * The admin-set monthly reward for this rank (not the player's own wheel
   * total above) — places 1 & 2 get a photo + description, place 3 a flat
   * TWA amount. Optional: the backend doesn't send these yet, see the "Топы"
   * admin-panel prompt. Undefined until then, so the UI just omits the slot.
   */
  prizePhotoUrl?: string;
  prizeText?: string;
  prizeTwa?: number;
};

export type TopBoard = { period: TopPeriod; top: TopRow[]; me: TopRow | null };

export type TopApi = { getTop(period: TopPeriod): Promise<TopBoard> };

const row = (r: any): TopRow => ({
  place: Number(r?.place) || 0,
  name: String(r?.name ?? ''),
  total: Number(r?.total) || 0,
  wins: Number(r?.wins) || 0,
  me: !!r?.me,
  avatarUrl: r?.avatarUrl ? String(r.avatarUrl) : null,
  prizePhotoUrl: r?.prizePhotoUrl ? String(r.prizePhotoUrl) : undefined,
  prizeText: r?.prizeText ? String(r.prizeText) : undefined,
  prizeTwa: r?.prizeTwa != null ? Number(r.prizeTwa) : undefined,
});

export const topApi: TopApi = {
  async getTop(period) {
    const d = await apiClient.get<any>(`/wheel/top?period=${period}`);
    return {
      period,
      top: Array.isArray(d?.top) ? d.top.map(row) : [],
      me: d?.me ? row(d.me) : null,
    };
  },
};
