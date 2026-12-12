import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Platform,
  AppState,
  AppStateStatus,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { AdCooldownPill } from './AdCooldownPill';
import { AdWatchButton } from './AdWatchButton';
import { AdCapsule } from './AdCapsule';
import { ArtTile } from '@/features/home/ui/ArtCards';
import { AdRewardModal } from './AdRewardModal';
import {
  showAppodealRewardedAd,
  preloadAppodealRewardedAd,
} from '@/shared/lib/appodeal/appodealService';
import { bonusApi } from '@/entities/bonus';
import { socketService } from '@/shared/lib/socket/socketService';
import { useBonus } from '@/shared/lib/hooks/useBonus';
import { useLanguage } from '@/shared/lib/hooks';
import { formatRewardPerViewLabel, formatSecondsCountdown } from '@/shared/constants/adRewards';
import type { AdsNextResponse } from '@/shared/types/bonus';
import { wp, hp, fontSize } from '@/shared/lib/responsive';
import { AppAlert, useAppAlert } from '@/shared/ui/AppAlert';

// Button graphic's own aspect ratio (icon + "+0,01 TWA" baked into the
// image; the "Посмотреть рекламу" title is a separate overlay below so it
// can be translated) — used so the button scales to the row's width
// without distorting. Matches the edited reklama_btn.png (926×372).

interface RewardedAdButtonProps {
  onSuccess?: () => void;
  onError?: (error: string) => void;
  /** 'capsule' — the white capsule on the wheel card (David, 04.11).
   *  'tile' — the first of the three tiles under the balance (David, 09.11). */
  variant?: 'pill' | 'capsule' | 'tile';
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Waits for the server to credit the reward — via the `bonusUpdated` socket
 * event (real-time, fires once the S2S callback from Appodeal lands), or by
 * polling the balance at 2s/5s/10s as a fallback. Gives up after ~15s; per
 * the backend's own contract that isn't an error — the callback can be
 * delayed and the balance just updates whenever it lands. */
async function waitForCredit(getBalanceTotal: () => Promise<number>): Promise<boolean> {
  const before = await getBalanceTotal().catch(() => null);

  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) {
        return;
      }
      settled = true;
      socketService.off('bonusUpdated', onBonus);
      resolve(ok);
    };
    const onBonus = () => finish(true);
    socketService.onBonusUpdated(onBonus);

    void (async () => {
      const checkpoints = [2000, 3000, 5000]; // cumulative 2s, 5s, 10s
      for (const delay of checkpoints) {
        await sleep(delay);
        if (settled) {
          return;
        }
        if (before !== null) {
          const current = await getBalanceTotal().catch(() => null);
          if (current !== null && current > before + 1e-6) {
            finish(true);
            return;
          }
        }
      }
      await sleep(5000); // reach ~15s total, giving the socket a last chance
      finish(false);
    })();
  });
}

export const RewardedAdButton: React.FC<RewardedAdButtonProps> = ({
  onSuccess,
  onError,
  variant = 'pill',
}) => {
  const { t, language } = useLanguage();
  const copy = t.main.balance;
  // "Watch ad" is short and fits on one line, so English can run bigger;
  // "Посмотреть"/"Переглянути" are long single words that need a smaller
  // size to fit their own line without RN force-breaking mid-word.
  const { getAdsNext, requestAd, fetchBalance, fetchLimits } = useBonus();
  const { showAlert, alertProps } = useAppAlert();
  const [loading, setLoading] = useState(false);
  // Сервер — единственный источник истины по очереди и паузам (нарастающим
  // в течение дня). `adsNext` — последний известный ответ GET /ads/next;
  // `secondsLeft` — чисто отображаемый локальный отсчёт, который тикает вниз
  // от присланного сервером значения и по достижении нуля перепроверяет
  // состояние заново, а не решает сам, что реклама уже доступна.
  const [adsNext, setAdsNext] = useState<AdsNextResponse | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [rewardAmount, setRewardAmount] = useState<number | null>(null);

  const pauseMessage = useCallback(
    (data: AdsNextResponse, waitSecondsOverride?: number): string => {
      if (data.doneToday >= data.totalPerDay) {
        return copy.pauseDailyLimitMessage.replace('{limit}', String(data.totalPerDay));
      }
      const secs = waitSecondsOverride ?? data.waitSeconds;
      return copy.pauseViewMessage.replace('{time}', formatSecondsCountdown(secs));
    },
    [copy.pauseDailyLimitMessage, copy.pauseViewMessage]
  );

  const refreshAdsNext = useCallback(async () => {
    const result = await getAdsNext();
    setAdsNext(result);
    setSecondsLeft(result ? Math.max(0, result.waitSeconds || 0) : 0);
    return result;
  }, [getAdsNext]);

  // Запрашиваем ads/next при входе на экран (фокус) и при возврате
  // приложения из фона — именно так сервер узнаёт актуальную паузу вместо
  // того, чтобы полагаться на состояние, пережившее уход с экрана.
  useFocusEffect(
    useCallback(() => {
      void refreshAdsNext();
      preloadAppodealRewardedAd();
    }, [refreshAdsNext])
  );

  useEffect(() => {
    const onChange = (state: AppStateStatus) => {
      if (state === 'active') {
        void refreshAdsNext();
      }
    };
    const sub = AppState.addEventListener('change', onChange);
    return () => sub.remove();
  }, [refreshAdsNext]);

  // Локальный тикер — только отображение. Когда доходит до нуля, не решаем
  // сами, что реклама уже доступна, а перепроверяем у сервера.
  const zeroHandledRef = useRef(false);
  useEffect(() => {
    if (secondsLeft <= 0) {
      return;
    }
    zeroHandledRef.current = false;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          if (!zeroHandledRef.current) {
            zeroHandledRef.current = true;
            void refreshAdsNext();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [secondsLeft > 0, refreshAdsNext]); // eslint-disable-line react-hooks/exhaustive-deps

  const blocked = !!adsNext && !adsNext.allowed;
  const isDisabled = loading || blocked;

  const handleWatchAd = async () => {
    if (Platform.OS === 'web') {
      showAlert(t.common.error, copy.adError);
      return;
    }

    if (adsNext && !adsNext.allowed) {
      // Кнопка и так должна быть заблокирована в этом состоянии — это
      // подстраховка на случай гонки между рендером и стейтом.
      showAlert(copy.limitReached, pauseMessage(adsNext));
      return;
    }

    setLoading(true);
    try {
      const outcome = await requestAd();
      if (!outcome.ok) {
        if (outcome.error === 'daily_limit') {
          setSecondsLeft(0);
          setAdsNext((prev) =>
            prev ? { ...prev, allowed: false, doneToday: prev.totalPerDay } : prev
          );
          showAlert(
            copy.limitReached,
            copy.pauseDailyLimitMessage.replace('{limit}', String(adsNext?.totalPerDay ?? ''))
          );
          onError?.('daily_limit');
          return;
        }
        if (outcome.error === 'too_early') {
          setSecondsLeft(outcome.waitSeconds);
          setAdsNext((prev) =>
            prev ? { ...prev, allowed: false, waitSeconds: outcome.waitSeconds } : prev
          );
          showAlert(
            copy.limitReached,
            copy.pauseViewMessage.replace('{time}', formatSecondsCountdown(outcome.waitSeconds))
          );
          onError?.('too_early');
          return;
        }
        showAlert(t.common.error, copy.adError);
        onError?.('ad-request failed');
        return;
      }

      const { reward } = outcome.data;

      const adResult = await showAppodealRewardedAd();
      if (!adResult.success) {
        showAlert(t.common.error, adResult.error || copy.adError);
        onError?.(adResult.error || 'Ad failed');
        return;
      }
      if (!adResult.earned) {
        return;
      }

      // Начисление клиент не инициирует — ждём сокет-событие `bonusUpdated`
      // (сервер шлёт его после обработки S2S-колбэка Appodeal), с опросом
      // баланса как fallback. См. ТЗ "tz-prilozhenie-reklama".
      const credited = await waitForCredit(async () => (await bonusApi.getBalance()).total);
      await refreshAdsNext();
      if (credited) {
        await fetchBalance();
        await fetchLimits();
        setRewardAmount(reward);
        onSuccess?.();
      } else {
        showAlert(copy.creditPendingTitle, copy.creditPendingMessage);
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : copy.generalError;
      showAlert(t.common.error, message);
      onError?.(message);
    } finally {
      setLoading(false);
      preloadAppodealRewardedAd();
    }
  };

  const timeLabel = formatSecondsCountdown(secondsLeft);

  let content: React.ReactNode;
  if (variant === 'tile') {
    // David's mockup tile (play icon cut from it); two words → two lines
    const twoLines = (t: string) => t.replace(' ', '\n');
    if (blocked) {
      content = (
        <ArtTile
          kind="ad"
          dim
          title={t.main.home.untilAd}
          sub={timeLabel}
          accessibilityLabel={t.main.home.nextAdIn.replace('{time}', timeLabel)}
        />
      );
    } else if (loading) {
      content = <ArtTile kind="ad" dim title={twoLines(t.main.home.watchAdLoading)} />;
    } else {
      content = (
        <ArtTile
          kind="ad"
          title={twoLines(t.main.home.adWatchTitle)}
          sub={formatRewardPerViewLabel(language === 'en' ? 'en-US' : 'ru-RU')}
          accessibilityLabel={t.main.home.watchAds}
          onPress={handleWatchAd}
        />
      );
    }
  } else if (variant === 'capsule') {
    if (blocked) {
      content = (
        <AdCapsule
          state="cooldown"
          label={t.main.home.untilAd}
          time={timeLabel}
          accessibilityLabel={t.main.home.nextAdIn.replace('{time}', timeLabel)}
        />
      );
    } else if (loading) {
      content = <AdCapsule state="loading" label={t.main.home.watchAdLoading} />;
    } else {
      content = (
        <AdCapsule
          state="ready"
          label={t.main.home.adWatchTitle}
          reward={t.main.home.adSpinReward.replace(
            '{reward}',
            formatRewardPerViewLabel(language === 'en' ? 'en-US' : 'ru-RU')
          )}
          accessibilityLabel={t.main.home.watchAds}
          onPress={handleWatchAd}
        />
      );
    }
  } else if (blocked) {
    content = (
      <AdCooldownPill
        label={t.main.home.untilAd}
        time={timeLabel}
        accessibilityLabel={t.main.home.nextAdIn.replace('{time}', timeLabel)}
      />
    );
  } else if (loading) {
    // Ad is currently being shown/claimed.
    content = (
      <View style={styles.loadingPill}>
        <ActivityIndicator color="#FFFFFF" size="small" />
        <Text style={styles.loadingPillText} numberOfLines={2}>
          {t.main.home.watchAdLoading}
        </Text>
      </View>
    );
  } else {
    content = (
      <AdWatchButton
        label={t.main.home.watchNow}
        reward={formatRewardPerViewLabel(language === 'en' ? 'en-US' : 'ru-RU')}
        disabled={isDisabled}
        accessibilityLabel={t.main.home.watchAds}
        onPress={handleWatchAd}
      />
    );
  }

  return (
    <>
      {content}
      <AdRewardModal
        amount={rewardAmount}
        title={`${t.common.success}!`}
        receivedLabel={t.main.balance.received}
        buttonLabel={t.main.balance.great}
        onClose={() => setRewardAmount(null)}
      />
      <AppAlert {...alertProps} />
    </>
  );
};

const styles = StyleSheet.create({
  loadingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(8),
    width: '100%',
    minHeight: hp(56),
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderRadius: wp(18),
    paddingHorizontal: wp(14),
    paddingVertical: hp(12),
  },
  loadingPillText: {
    flexShrink: 1,
    fontSize: fontSize(13),
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
