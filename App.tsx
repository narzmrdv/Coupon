import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import 'react-native-reanimated';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import MobileAds from 'react-native-google-mobile-ads';
import { registerGlobals } from '@livekit/react-native';

// Must run once before any LiveKit usage (voice calls — see src/features/call).
registerGlobals();

import './global.css';

import RootNavigator from '@/app/navigation/RootNavigator';
import { ApiProvider } from '@/app/providers/ApiProvider';
import { LanguageProvider } from '@/shared/lib/hooks';
import { handleRootNavigationState } from '@/shared/lib/admob';
import {
  initAppodeal,
  preloadAppodealRewardedAd,
  setAppodealUserId,
} from '@/shared/lib/appodeal/appodealService';
import { useUpdateCheck } from '@/shared/lib/hooks/useUpdateCheck';
import { useLanguage, useProfile } from '@/shared/lib/hooks';
import { navigationRef } from '@/shared/lib/navigation/navigationRef';
import { useGameFonts } from '@/shared/ui/fonts';
import { UpdateAvailableModal } from '@/shared/ui/UpdateAvailableModal';
import {
  checkInitialNotificationRoute,
  setupNotificationResponseListener,
} from '@/shared/lib/notifications/pushService';
import { useCall } from '@/features/call/lib/useCall';
import { CallModal } from '@/features/call/ui/CallModal';

function AppContent() {
  const { t } = useLanguage();
  const { latestVersion, dismiss, openStore } = useUpdateCheck();
  const call = useCall();
  const { data: profile } = useProfile();
  useGameFonts();

  // Tapping a push notification while the app is already running/backgrounded.
  useEffect(() => setupNotificationResponseListener(), []);

  // Ties Appodeal's S2S reward callbacks to our own user — see appodealService.
  useEffect(() => {
    if (profile?.id) {
      setAppodealUserId(String(profile.id));
    }
  }, [profile?.id]);

  return (
    <SafeAreaProvider>
      <NavigationContainer
        ref={navigationRef}
        onReady={() => checkInitialNotificationRoute()}
        onStateChange={(state) => {
          void handleRootNavigationState(state);
        }}>
        <RootNavigator />
        <StatusBar style="auto" />
      </NavigationContainer>
      <UpdateAvailableModal
        version={latestVersion}
        title={t.update.title}
        text={t.update.text}
        laterLabel={t.update.later}
        updateLabel={t.update.update}
        onLater={dismiss}
        onUpdate={openStore}
      />
      <CallModal
        status={call.status}
        staffName={call.staffName}
        muted={call.muted}
        durationSec={call.durationSec}
        copy={{
          connecting: t.call.connecting,
          ended: t.call.ended,
          error: t.call.error,
          close: t.call.close,
          supportName: t.call.supportName,
        }}
        onHangup={call.hangup}
        onToggleMute={call.toggleMute}
        onDismiss={call.dismiss}
      />
    </SafeAreaProvider>
  );
}

export default function App() {
  useEffect(() => {
    if (Platform.OS === 'web') {
      return;
    }
    // Still needed for banner/interstitial placements (unrelated to rewarded,
    // which now goes entirely through Appodeal's mediation — see below).
    void MobileAds()
      .initialize()
      .then((adapterStatuses) => {
        console.log('AdMob initialized:', adapterStatuses);
      })
      .catch((e: unknown) => {
        console.warn('AdMob init failed:', e);
      });

    initAppodeal();
    preloadAppodealRewardedAd();
  }, []);

  return (
    <LanguageProvider>
      <ApiProvider>
        <AppContent />
      </ApiProvider>
    </LanguageProvider>
  );
}
