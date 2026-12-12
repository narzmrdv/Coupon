/** Shared (not per-user) monthly charity progress — same for every viewer. */
export interface CharityState {
  /** Total TWA donated by all users this month. */
  totalDonated: number;
  /** This month's donation goal, in TWA. */
  monthlyGoal: number;
}

export interface DonateResponse {
  /** User's TWA balance after the donation. */
  balance: number;
  /** Updated running total for the month, after this donation. */
  totalDonated: number;
}
