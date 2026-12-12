import Appodeal, { AppodealAdType, AppodealRewardedEvents } from 'react-native-appodeal';
import { getAppodealAppKey } from '@/shared/config/appodealConfig';

export type AppodealRewardedResult = {
  success: boolean;
  earned: boolean;
  error?: string;
};

let initStarted = false;
let pendingUserId: string | null = null;

/** Idempotent — safe to call on every app start. No-ops where no App Key is
 *  configured for this platform (iOS pending, see appodealConfig). */
export function initAppodeal(): void {
  if (initStarted) {
    return;
  }
  const appKey = getAppodealAppKey();
  if (!appKey) {
    return;
  }
  initStarted = true;
  try {
    if (pendingUserId) {
      Appodeal.setUserId(pendingUserId);
    }
    Appodeal.initialize(appKey, AppodealAdType.REWARDED_VIDEO);
  } catch (e: unknown) {
    console.warn('[Appodeal] init failed:', e);
  }
}

/** Ties S2S reward callbacks to our own user id — call once the profile is
 *  known (see App.tsx), before any rewarded show. Safe to call before
 *  `initAppodeal()` — the id is applied as soon as init runs. */
export function setAppodealUserId(userId: string): void {
  pendingUserId = userId;
  if (!initStarted) {
    return;
  }
  Appodeal.setUserId(userId);
}

export function isAppodealRewardedReady(): boolean {
  return initStarted && Appodeal.isLoaded(AppodealAdType.REWARDED_VIDEO);
}

/** Autocache is on by default — this just nudges a fresh cache cycle. */
export function preloadAppodealRewardedAd(): void {
  if (!initStarted) {
    return;
  }
  Appodeal.cache(AppodealAdType.REWARDED_VIDEO);
}

export function showAppodealRewardedAd(placement?: string): Promise<AppodealRewardedResult> {
  return new Promise((resolve) => {
    if (!initStarted || !Appodeal.canShow(AppodealAdType.REWARDED_VIDEO, placement)) {
      resolve({ success: false, earned: false, error: 'Appodeal rewarded ad not ready' });
      return;
    }

    let settled = false;
    let earned = false;
    const subs: { remove: () => void }[] = [];

    const finish = (result: AppodealRewardedResult) => {
      if (settled) {
        return;
      }
      settled = true;
      subs.forEach((s) => s.remove());
      resolve(result);
    };

    subs.push(
      Appodeal.addEventListener(AppodealRewardedEvents.REWARD, () => {
        earned = true;
      }),
    );
    subs.push(
      Appodeal.addEventListener(AppodealRewardedEvents.CLOSED, () =>
        finish({ success: true, earned }),
      ),
    );
    subs.push(
      Appodeal.addEventListener(AppodealRewardedEvents.FAILED_TO_LOAD, () =>
        finish({ success: false, earned: false, error: 'Rewarded ad failed to load' }),
      ),
    );
    subs.push(
      Appodeal.addEventListener(AppodealRewardedEvents.FAILED_TO_SHOW, () =>
        finish({ success: false, earned: false, error: 'Rewarded ad failed to show' }),
      ),
    );

    Appodeal.show(AppodealAdType.REWARDED_VIDEO, placement);
  });
}
