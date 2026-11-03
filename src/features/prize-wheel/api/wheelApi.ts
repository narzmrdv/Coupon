import { apiClient } from '@/shared/lib/api/apiClient';
import type { SectorId, PrizeKind } from '../model/sectors';

/**
 * Server contract for the prize wheel (implemented in server/wheel on the
 * 2BRO side, to be merged into the twaio.net api-server by Sardor).
 *
 *   GET  /wheel/state  → WheelState
 *   POST /wheel/spin   → SpinResult   body: { useFreeSpin: boolean }
 *
 * The server draws the prize, charges 0.01 TWA (or burns a free spin),
 * credits TWA / free spins, issues promo codes — all in one transaction.
 * The app only animates to `sectorId`.
 */
export const WHEEL_ENDPOINTS = {
  STATE: '/wheel/state',
  SPIN: '/wheel/spin',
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

export type WheelApi = {
  getState(): Promise<WheelState>;
  spin(useFreeSpin: boolean): Promise<SpinResult>;
};

export const wheelApi: WheelApi = {
  async getState() {
    const d = await apiClient.get<WheelState>(WHEEL_ENDPOINTS.STATE);
    // NUMERIC columns sometimes arrive as strings (see bonusApi.getBalance).
    return {
      balance: Number(d.balance) || 0,
      freeSpins: Number(d.freeSpins) || 0,
      spinPrice: Number(d.spinPrice) || 0.01,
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
};
