import { apiClient } from '@/shared/lib/api/apiClient';
import { SPIN_PRICE, type SectorId, type PrizeKind } from '../model/sectors';

/**
 * Server contract for the prize wheel (implemented in server/wheel on the
 * 2BRO side, to be merged into the twaio.net api-server by Sardor).
 *
 *   GET  /wheel/state    → WheelState
 *   POST /wheel/spin     → SpinResult   body: { useFreeSpin: boolean }
 *   GET  /wheel/winners  → Winner[]     latest real wins, names already masked
 *   GET  /wheel/prizes   → MyPrize[]    the player's own wins, newest first
 *
 * The server draws the prize, charges SPIN_PRICE TWA (or burns a free spin),
 * credits TWA / free spins, issues promo codes — all in one transaction.
 * The app only animates to `sectorId`.
 */
export const WHEEL_ENDPOINTS = {
  STATE: '/wheel/state',
  SPIN: '/wheel/spin',
  WINNERS: '/wheel/winners',
  PRIZES: '/wheel/prizes',
} as const;

export type WheelState = {
  balance: number;
  freeSpins: number;
  spinPrice: number;
};

export type SpinResult = {
  spinId: string;
  sectorId: SectorId;
  kind: PrizeKind;
  /** TWA credited, for kind === 'twa'. */
  amount?: number;
  /** Promo code, for kind === 'promo'. */
  code?: string;
  /** Balance and free spins after this spin. */
  balance: number;
  freeSpins: number;
};

/** One real win for the public feed. Empty spins are never listed. */
export type Winner = {
  id: string;
  /** Masked by the server: "Олена К.", nickname, never a full name or contact. */
  name: string;
  sectorId: SectorId;
  amount?: number;
  /** ISO time of the win. */
  at: string;
};

/** One of the player's own wins ("Мои призы"). Empty spins are never listed. */
export type MyPrize = {
  spinId: string;
  sectorId: SectorId;
  kind: PrizeKind;
  amount?: number;
  /** Promo code, for kind === 'promo'. */
  code?: string;
  /** The manager has already honoured this promo code. */
  redeemed?: boolean;
  /** ISO time of the win. */
  at: string;
};

export type WheelApi = {
  getState(): Promise<WheelState>;
  spin(useFreeSpin: boolean): Promise<SpinResult>;
  getWinners(): Promise<Winner[]>;
  getMyPrizes(): Promise<MyPrize[]>;
};

export const wheelApi: WheelApi = {
  async getState() {
    const d = await apiClient.get<WheelState>(WHEEL_ENDPOINTS.STATE);
    // NUMERIC columns sometimes arrive as strings (see bonusApi.getBalance).
    return {
      balance: Number(d.balance) || 0,
      freeSpins: Number(d.freeSpins) || 0,
      spinPrice: Number(d.spinPrice) || SPIN_PRICE,
    };
  },
  async spin(useFreeSpin) {
    const d = await apiClient.post<SpinResult>(WHEEL_ENDPOINTS.SPIN, { useFreeSpin });
    return {
      ...d,
      amount: d.amount !== undefined ? Number(d.amount) : undefined,
      balance: Number(d.balance) || 0,
      freeSpins: Number(d.freeSpins) || 0,
    };
  },
  async getWinners() {
    const d = await apiClient.get<Winner[]>(WHEEL_ENDPOINTS.WINNERS);
    return Array.isArray(d) ? d.slice(0, 30) : [];
  },
  async getMyPrizes() {
    const d = await apiClient.get<MyPrize[]>(WHEEL_ENDPOINTS.PRIZES);
    return Array.isArray(d)
      ? d.map((p) => ({ ...p, amount: p.amount != null ? Number(p.amount) : undefined }))
      : [];
  },
};
