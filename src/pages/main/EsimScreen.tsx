import React from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/app/navigation/MainStack';
import { useLanguage } from '@/shared/lib/hooks';
import { EsimView } from '@/features/esim/ui/EsimView';
import { esimApi } from '@/features/esim/api/esimApi';

/** "eSIM — Тарифы" — opened from the home eSIM card (24.11). */
export const EsimScreen = () => {
  const { language } = useLanguage();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const lang = language === 'en' || language === 'uk' ? language : 'ru';
  return (
    <EsimView
      api={esimApi}
      lang={lang}
      onBack={() => navigation.goBack()}
      onBuy={(plan) =>
        navigation.navigate('MainTabs', {
          screen: 'Chat',
          params: {
            draftMessage: `Здравствуйте! Хочу купить eSIM: ${plan.sizeGb} ГБ на ${plan.days} дней за ${plan.priceTwa} TWA.`,
          },
        })
      }
    />
  );
};
