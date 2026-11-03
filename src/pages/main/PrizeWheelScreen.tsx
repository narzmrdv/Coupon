import React from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/app/navigation/MainStack';
import { useLanguage } from '@/shared/lib/hooks';
import { wheelApi } from '@/features/prize-wheel/api/wheelApi';
import { PrizeWheelView } from '@/features/prize-wheel/ui/PrizeWheelView';
import type { Lang } from '@/features/prize-wheel/model/sectors';

/**
 * "Колесо удачи" — prize wheel, 0.01 TWA per spin, prizes drawn on the
 * server. Replaces the old multiplayer jackpot (WheelOfFortuneScreen, kept
 * in the repo untouched in case it needs to come back).
 */
export function PrizeWheelScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { language } = useLanguage();
  const lang: Lang = language === 'en' || language === 'uk' ? language : 'ru';

  return (
    <PrizeWheelView
      api={wheelApi}
      lang={lang}
      onBack={() => navigation.goBack()}
      onTopUp={() => navigation.navigate('TopUp')}
      onWriteChat={(draft) =>
        navigation.navigate('MainTabs', { screen: 'Chat', params: { draftMessage: draft } })
      }
    />
  );
}
