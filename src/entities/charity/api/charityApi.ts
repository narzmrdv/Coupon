import { apiClient } from '@/shared/lib/api/apiClient';
import { API_CONFIG } from '@/shared/config/api';
import type { CharityState, DonateResponse } from '@/shared/types/charity';

class CharityApi {
  /** Current month's shared donation total/goal — same for every user. */
  async getState(): Promise<CharityState> {
    const data = await apiClient.get<Partial<CharityState>>(API_CONFIG.ENDPOINTS.CHARITY.STATE);
    return {
      totalDonated: Number(data.totalDonated) || 0,
      monthlyGoal: Number(data.monthlyGoal) || 0,
    };
  }

  /** Donate `amount` TWA from the user's own balance. Server rejects if the balance is insufficient. */
  async donate(amount: number): Promise<DonateResponse> {
    const data = await apiClient.post<Partial<DonateResponse>>(API_CONFIG.ENDPOINTS.CHARITY.DONATE, {
      amount,
    });
    return {
      balance: Number(data.balance) || 0,
      totalDonated: Number(data.totalDonated) || 0,
    };
  }
}

export const charityApi = new CharityApi();
