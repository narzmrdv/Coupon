import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/app/navigation/MainStack';
import { useLanguage } from '@/shared/lib/hooks';
import { TopPlayersView } from '@/features/top-players/ui/TopPlayersView';
import { topApi } from '@/features/top-players/api/topApi';

/** "Топ игроков" — opened from the home quick actions (David, 07.11). */
export const TopPlayersScreen = () => {
  const { language } = useLanguage();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  useEffect(() => {
    // Prefer the uploaded server URL (survives app updates/reinstalls) over
    // the device-local picker path, same reasoning as HomePage's avatar.
    AsyncStorage.multiGet(['@profile_avatar_url', '@profile_avatar']).then((pairs) => {
      const avatarUrl = pairs[0][1];
      const localAvatar = pairs[1][1];
      setAvatarUri(avatarUrl || localAvatar || null);
    }, () => {});
  }, []);

  const lang = language === 'en' || language === 'uk' ? language : 'ru';
  return (
    <TopPlayersView
      api={topApi}
      lang={lang}
      avatarUri={avatarUri}
      onBack={() => navigation.goBack()}
      onSpin={() => navigation.navigate('WheelOfFortune')}
    />
  );
};
