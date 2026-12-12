import {
  Dimensions,
  ImageBackground,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  useWindowDimensions,
  RefreshControl,
  Linking,
  Animated,
  Pressable,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Settings, Languages, User, Camera, Pencil, ChevronRight } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { apiClient } from '@/shared/lib/api/apiClient';
import { API_CONFIG } from '@/shared/config/api';
import { useLanguage, useDeleteAccount, useBonus } from '../../shared/lib/hooks';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState, useEffect } from 'react';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AirplaneBackground } from '../../shared/ui/AirplaneBackground';
import { AdBanner } from '@/features/ads/ui/AdBanner';
import { RewardedAdButton } from '@/features/ads/ui/RewardedAdButton';
import { AdvertiseRow } from '@/features/home/ui/HomeCards';
import {
  ArtTile,
  BalanceArt,
  EsimArt,
  QuickArt,
  TourPriceArt,
} from '@/features/home/ui/ArtCards';
import { WinnersTicker } from '@/features/prize-wheel/ui/WinnersTicker';
import { wheelApi } from '@/features/prize-wheel/api/wheelApi';
import { usePressPulse, useBreathe } from '@/shared/ui/PressPulse';
import { AppAlert, useAppAlert } from '@/shared/ui/AppAlert';
import { HOME_BOLD, HOME_MED } from '@/shared/ui/fonts';
import {
  wp,
  hp,
  fontSize,
  sizes,
  responsive,
  isSmallDevice,
  isTablet,
} from '../../shared/lib/responsive';

const WHEEL_TITLE: Record<string, string> = {
  ru: 'Колесо удачи',
  en: 'Wheel of Fortune',
  uk: 'Колесо удачі',
};

// eSIM isn't working yet — hide the entry point until it is. Flip this back
// to re-show the card; nothing else about it needs to change.
const ESIM_ENABLED = false;

/** Header lettering scales with the width WITHOUT rounding to whole pixels:
 * wp() rounds, and 11.5 vs 12 is already a visible 8% in the greeting's width. */
const exact = (n: number) => (n * Dimensions.get('window').width) / 393;
/** Ink of David's home mockup (name, greeting, header icons). */
const NAVY = '#13117E';
const FACEBOOK_PAGE_URL = 'https://www.facebook.com/share/g/1JPvHcmJTq';
/**
 * Telegram username (without @) advertisers write to from the "Ваша реклама в
 * приложении!" tile — David's, 05.11. The link carries a ready message.
 * Empty → the in-app chat with the manager opens instead.
 */
const ADVERTISE_TELEGRAM = 'Bossdavill';

type MainTabParamList = {
  Home: undefined;
  Chat: { draftMessage?: string } | undefined;
  Documents: undefined;
};

type RootStackParamList = {
  MainTabs: undefined;
  BonusShop: undefined;
  Charity: undefined;
  Settings: undefined;
  LuckyTicket: undefined;
  WheelOfFortune: undefined;
  MysteryBox: undefined;
  TopUp: undefined;
  InstallmentCalculator: { tourId?: number; amount?: number } | undefined;
  InstallmentsList: undefined;
  TopPlayers: undefined;
  Esim: undefined;
};

type NavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const HomePage = () => {
  const { t, language, setLanguage } = useLanguage();
  const wheelLang = language === 'en' || language === 'uk' ? language : 'ru';
  const deleteAccountMutation = useDeleteAccount();
  const navigation = useNavigation<NavigationProp>();
  const { width } = useWindowDimensions();
  const { balance, fetchBalance } = useBonus();
  const userBalance = balance?.available || 0;

  const [refreshing, setRefreshing] = useState(false);
  const DEFAULT_NICKNAME = language === 'en' ? 'User' : 'Юзер';
  const [nickname, setNickname] = useState(DEFAULT_NICKNAME);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [editingNickname, setEditingNickname] = useState(false);
  const [nicknameInput, setNicknameInput] = useState('');
  const [avatarPickerVisible, setAvatarPickerVisible] = useState(false);
  const { showAlert, alertProps } = useAppAlert();

  useEffect(() => {
    AsyncStorage.multiGet(['@profile_nickname', '@profile_avatar_url', '@profile_avatar']).then(
      (pairs) => {
        const nick = pairs[0][1];
        const avatarUrl = pairs[1][1];
        const localAvatar = pairs[2][1];
        if (nick) setNickname(nick);
        // The server URL survives app updates/reinstalls; the device-local
        // file:// path (from the picker's cache) does not, which is why the
        // avatar used to "disappear" after updating the app. Prefer the
        // stable URL and only fall back to the local file for a user who
        // picked a photo but whose upload hasn't finished/synced yet.
        if (avatarUrl) setAvatarUri(avatarUrl);
        else if (localAvatar) setAvatarUri(localAvatar);
      }
    );
    // The nickname used to be AsyncStorage-only too, so it was wiped on every
    // reinstall exactly like the avatar was. The server copy (set via
    // handleSaveNickname below) is the source of truth once it exists.
    apiClient
      .get<{ name?: string; email?: string; avatarUrl?: string | null }>(
        API_CONFIG.ENDPOINTS.AUTH_PROFILE
      )
      .then((res) => {
        const serverName = res?.name;
        const serverAvatar = res?.avatarUrl;
        // `name` defaults to the account's email until the user picks a
        // nickname (see /auth/register) — never show that as a "nickname".
        if (serverName && serverName !== res?.email) {
          setNickname(serverName);
          void AsyncStorage.setItem('@profile_nickname', serverName);
        }
        if (serverAvatar) {
          setAvatarUri(serverAvatar);
          void AsyncStorage.setItem('@profile_avatar_url', serverAvatar);
        }
      })
      .catch(() => {});
  }, []);

  // Saves locally for instant display AND uploads to the server so other
  // players can actually see it (e.g. in the Jackpot wheel) — avatars used
  // to be device-local only, which meant nobody else could ever see them.
  const persistAvatar = async (uri: string) => {
    setAvatarUri(uri);
    await AsyncStorage.setItem('@profile_avatar', uri);
    try {
      const filename = uri.split('/').pop() || 'avatar.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';
      const formData = new FormData();
      formData.append('file', { uri, name: filename, type } as any);
      const response = await apiClient
        .getInstance()
        .post<{ url?: string; filename?: string }>(API_CONFIG.ENDPOINTS.BONUS.UPLOAD, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      const uploadedUrl = response.data?.url;
      if (uploadedUrl) {
        await AsyncStorage.setItem('@profile_avatar_url', uploadedUrl);
        // Switch to the stable URL right away so this session already
        // matches what a fresh app start would show after an update.
        setAvatarUri(uploadedUrl);
      }
    } catch (error) {
      if (__DEV__) console.error('[HomePage] Failed to upload avatar:', error);
      // Not fatal — the avatar still shows locally, it just won't be
      // visible to other players until a retry succeeds.
    }
  };

  const handleAvatarPress = () => {
    setAvatarPickerVisible(true);
  };

  const pickAvatarFromGallery = async () => {
    setAvatarPickerVisible(false);
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showAlert('Нет доступа', 'Нужно разрешение на доступ к галерее');
        return;
      }
      // No native crop step — the avatar circle already clips
      // whatever's picked via CSS (borderRadius + cover), and the
      // system crop dialog was a confusing extra step with no clear
      // "done" affordance on some devices/launchers.
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        await persistAvatar(result.assets[0].uri);
      }
    } catch (error: any) {
      if (__DEV__) console.error('[HomePage] Gallery avatar pick failed:', error);
      showAlert('Ошибка', error?.message || 'Не удалось выбрать фото. Попробуйте ещё раз.');
    }
  };

  const pickAvatarFromCamera = async () => {
    setAvatarPickerVisible(false);
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (perm.status !== 'granted') {
        showAlert('Нет доступа', 'Нужно разрешение на использование камеры');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: false,
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        await persistAvatar(result.assets[0].uri);
      }
    } catch (error: any) {
      if (__DEV__) console.error('[HomePage] Camera avatar pick failed:', error);
      showAlert('Ошибка', error?.message || 'Не удалось сделать фото. Попробуйте ещё раз.');
    }
  };

  const handleSaveNickname = async () => {
    const trimmed = nicknameInput.trim() || DEFAULT_NICKNAME;
    setNickname(trimmed);
    setEditingNickname(false);
    await AsyncStorage.setItem('@profile_nickname', trimmed);
    if (trimmed === DEFAULT_NICKNAME) return;
    try {
      // Saves server-side so it survives a reinstall, same as the avatar —
      // not fatal if it fails, the nickname still shows locally this session.
      await apiClient.put(API_CONFIG.ENDPOINTS.AUTH_PROFILE, { name: trimmed });
    } catch (error) {
      if (__DEV__) console.error('[HomePage] Failed to sync nickname:', error);
    }
  };

  // Обновлять баланс при возврате на экран
  useFocusEffect(
    useCallback(() => {
      fetchBalance();
    }, [fetchBalance])
  );

  // Pull-to-refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchBalance();
    setRefreshing(false);
  }, [fetchBalance]);

  // Адаптивные размеры на основе текущей ширины экрана
  const BANNER_WIDTH = width - wp(32);
  const iconSize = responsive({ xs: 28, sm: 32, lg: 36, default: 32 });

  const toggleLanguage = () => {
    if (language === 'en') {
      setLanguage('ru');
    } else if (language === 'ru') {
      setLanguage('uk');
    } else {
      setLanguage('en');
    }
  };

  const getLanguageLabel = () => {
    switch (language) {
      case 'en':
        return 'EN';
      case 'ru':
        return 'RU';
      case 'uk':
        return 'UA';
      default:
        return 'EN';
    }
  };

  const handleDeleteAccount = () => {
    showAlert(t.common.deleteAccount, t.common.deleteAccountConfirm, [
      {
        text: t.common.cancel,
        style: 'cancel',
      },
      {
        text: t.common.delete,
        onPress: async () => {
          try {
            await deleteAccountMutation.mutateAsync();
          } catch (error: any) {
            showAlert(t.common.error, t.common.deleteAccountFailed);
          }
        },
        style: 'destructive',
      },
    ]);
  };

  const handleOpenSettings = () => {
    navigation.navigate('Settings');
  };

  const handleOpenCharity = () => {
    navigation.navigate('Charity');
  };

  // en uses a period, ru/uk use a comma — toLocaleString() alone doesn't
  // reliably follow app language on Hermes, which defaults to its own locale
  // regardless of what language the user picked in-app.
  const formattedBalance = userBalance.toFixed(2).replace('.', language === 'en' ? '.' : ',');

  const handleAdvertise = () => {
    const draft = t.main.home.advertiseDraft;
    if (ADVERTISE_TELEGRAM) {
      void Linking.openURL(`https://t.me/${ADVERTISE_TELEGRAM}?text=${encodeURIComponent(draft)}`);
      return;
    }
    navigation.navigate('Chat', { draftMessage: draft });
  };

  const handleOpenFacebook = () => {
    if (!FACEBOOK_PAGE_URL) {
      showAlert(t.common.error, 'Facebook page URL is not configured yet.');
      return;
    }
    void Linking.openURL(FACEBOOK_PAGE_URL);
  };

  const handleOpenTops = () => navigation.navigate('TopPlayers');

  const greetingParts = t.main.home.greeting
    .replace(/\s*\p{Extended_Pictographic}\uFE0F?/gu, '')
    .split('TWA');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AirplaneBackground />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0EA5E9']} />
        }>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.profileRow}>
            {/* Avatar */}
            <TouchableOpacity
              onPress={handleAvatarPress}
              activeOpacity={0.8}
              style={styles.avatarWrapper}>
              {avatarUri ? (
                <Image
                  source={{ uri: avatarUri }}
                  style={styles.avatarImage}
                  onError={() => setAvatarUri(null)}
                />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <User size={wp(34)} color="#0EA5E9" strokeWidth={2} />
                </View>
              )}
              <View style={styles.cameraOverlay}>
                <Camera size={wp(13)} color="#FFFFFF" strokeWidth={2.4} />
              </View>
            </TouchableOpacity>

            {/* Nickname + Edit */}
            <View style={styles.profileTextColumn}>
              <View style={styles.nicknameRow}>
                {editingNickname ? (
                  <TextInput
                    style={styles.nicknameInput}
                    value={nicknameInput}
                    onChangeText={setNicknameInput}
                    onSubmitEditing={handleSaveNickname}
                    onBlur={handleSaveNickname}
                    autoFocus
                    returnKeyType="done"
                    maxLength={30}
                  />
                ) : (
                  <View style={styles.nicknameClip}>
                    <Text style={styles.nicknameText} numberOfLines={1}>
                      {nickname}
                    </Text>
                    {nickname.length > 8 && (
                      <LinearGradient
                        colors={['rgba(248, 250, 252, 0)', '#F8FAFC']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.nicknameFade}
                        pointerEvents="none"
                      />
                    )}
                  </View>
                )}
                {!editingNickname && (
                  <TouchableOpacity
                    onPress={() => {
                      setNicknameInput(nickname);
                      setEditingNickname(true);
                    }}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Pencil size={wp(15.5)} color={NAVY} strokeWidth={2.4} />
                  </TouchableOpacity>
                )}
              </View>
              {/* David, 11.11: lettering as in his mockup, «TWA» bold, no emoji */}
              <Text style={styles.welcomeText} numberOfLines={2}>
                {greetingParts[0]}
                {greetingParts.length > 1 && <Text style={styles.welcomeBrand}>TWA</Text>}
                {greetingParts[1]}
              </Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            {/* Charity hidden on iOS: Apple rejected 1.0.72 under Guideline
                3.2.2(iv) — in-app charitable donations aren't allowed unless
                the org is an approved Benevity/Candid nonprofit. Stays
                Android-only until that's resolved; the screen/route itself
                is untouched. */}
            {Platform.OS !== 'ios' && (
              <TouchableOpacity
                style={styles.donateIconButton}
                onPress={handleOpenCharity}
                activeOpacity={0.7}>
                <Image source={require('../../../assets/donate_icon.png')} style={styles.donateIcon} />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.settingsIconButton}
              onPress={handleOpenSettings}
              activeOpacity={0.7}>
              <Settings size={wp(24)} color={NAVY} strokeWidth={2.1} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.languageButton}
              onPress={toggleLanguage}
              activeOpacity={0.7}>
              <Languages size={wp(19)} color={NAVY} strokeWidth={2.1} />
              <Text style={styles.languageText}>{getLanguageLabel()}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Balance — David's mockup 09.11, art cut from it, text live */}
        <View style={styles.bannerSection}>
          <BalanceArt label={t.main.home.balance} amount={formattedBalance} unit="TWA" />
          <View style={styles.tilesRow}>
            <RewardedAdButton variant="tile" onSuccess={() => void fetchBalance()} />
            <ArtTile
              kind="buy"
              title={t.main.home.buyTwaTitle.replace(/ (?=\S+$)/, '\n')}
              onPress={() => navigation.navigate('TopUp')}
            />
            <ArtTile
              kind="shop"
              title={t.main.home.shopTitle}
              sub={t.main.home.shopSubtitle}
              subTone="navy"
              onPress={() => navigation.navigate('BonusShop')}
            />
          </View>
        </View>

        {/* «Хочу узнать стоимость тура» — swapped with eSIM below it, so this
            stronger call-to-action leads right after the balance tiles. */}
        <View style={styles.cardSection}>
          <TourPriceArt
            lang={language}
            line1={t.main.home.tourPriceLine1}
            line2={t.main.home.tourPriceLine2}
            onPress={() =>
              navigation.navigate('Chat', { draftMessage: t.main.home.tourPriceDraft })
            }
          />
        </View>

        {/* Wheel of Fortune — hidden on iOS: Apple rejected 1.0.71 under
            Guideline "Gaming, Gambling, and Lotteries" because paid spins
            are funded from a balance that can be bought with real money
            (EUR) and can pay out more of it. Pending a compliant redesign
            (free-spins-only) or a business-entity account, this entry point
            stays Android-only; the screen/route itself is untouched. */}
        {Platform.OS !== 'ios' && (
          <View style={styles.wheelSection}>
            <PulseCard onPress={() => navigation.navigate('WheelOfFortune')}>
              {(pulse) => (
                // David, 11.11: the card as it was in the app (koleso), only its
                // slots now show the prizes of the game wheel
                <ImageBackground
                  source={require('../../../assets/koleso_prizes.png')}
                  style={styles.wheelBanner}
                  imageStyle={styles.wheelBannerImage}
                  resizeMode="cover">
                  <View style={styles.wheelBannerContent}>
                    <Text style={styles.wheelTitle}>{WHEEL_TITLE[language] ?? WHEEL_TITLE.ru}</Text>
                    {/* ad button lives on the wheel card now (David, 04.11): one ad = one spin */}
                    <View style={styles.wheelAdSlot}>
                      <RewardedAdButton variant="capsule" onSuccess={() => void fetchBalance()} />
                    </View>
                    <Animated.View
                      style={[
                        styles.playNowButton,
                        { transform: [{ scale: pulse.scale }, { scale: pulse.breathe }] },
                      ]}>
                      <Text style={styles.playNowButtonText}>{t.main.home.playNow}</Text>
                      <ChevronRight size={wp(16)} color="#1E293B" strokeWidth={2.5} />
                      <Animated.View pointerEvents="none" style={pulse.ringStyle} />
                    </Animated.View>
                    {/* Real recent wins — "others win, so can I" (David's idea). */}
                    <WinnersTicker api={wheelApi} lang={wheelLang} compact />
                  </View>
                </ImageBackground>
              )}
            </PulseCard>
          </View>
        )}

        {/* eSIM — David's mockup art (esim.png) with live text, same pattern as the tiles above */}
        {ESIM_ENABLED && (
          <View style={styles.esimCard}>
            <EsimArt
              title={t.main.home.esimTitle}
              subtitle={t.main.home.esimSubtitle}
              onPress={() => navigation.navigate('Esim')}
            />
          </View>
        )}

        {/* Quick actions — two cards side by side (David, 09.11) */}
        <View style={styles.section}>
          <View style={styles.sectionTitleWrap}>
            <Text style={styles.sectionTitle}>⚡ {t.main.home.quickActions}</Text>
          </View>
          <View style={styles.quickRow}>
            <QuickArt
              kind="fb"
              title={t.main.home.facebookTitle}
              subtitle={t.main.home.facebookSubtitle}
              onPress={handleOpenFacebook}
            />
            <QuickArt
              kind="tops"
              title={t.main.home.topsTitle}
              subtitle={t.main.home.topsSubtitle}
              onPress={handleOpenTops}
            />
          </View>
        </View>

        {/* "Ваша реклама в приложении!" — kept from the first task, now its own row */}
        <View style={styles.cardSection}>
          <AdvertiseRow
            tag={t.main.home.advertiseTag}
            line1={t.main.home.advertiseLine1}
            line2={t.main.home.advertiseLine2}
            onPress={handleAdvertise}
          />
        </View>

        {/* Banner Ad — между секциями */}
        <View style={styles.adBannerSlot}>
          <AdBanner />
        </View>

        <View style={{ height: hp(90) }} />
      </ScrollView>

      <AppAlert
        visible={avatarPickerVisible}
        title="Фото профиля"
        message="Выберите источник"
        onRequestClose={() => setAvatarPickerVisible(false)}
        actions={[
          { label: 'Галерея', onPress: pickAvatarFromGallery },
          { label: 'Камера', onPress: pickAvatarFromCamera },
          { label: 'Отмена', variant: 'cancel', onPress: () => setAvatarPickerVisible(false) },
        ]}
      />

      <AppAlert {...alertProps} />
    </SafeAreaView>
  );
};

type CardPulse = {
  scale: Animated.Value;
  breathe: Animated.AnimatedInterpolation<number>;
  ringStyle: ReturnType<typeof usePressPulse>['ringStyle'];
};

/**
 * The wheel card: the whole card is the tap target, the "Играть сейчас"
 * button answers it — sinks on touch, springs back with a ring pulse, and
 * breathes softly every few seconds to invite a tap.
 */
function PulseCard({
  onPress,
  children,
}: {
  onPress: () => void;
  children: (p: CardPulse) => React.ReactNode;
}) {
  const p = usePressPulse({ ringRadius: wp(18) });
  const breathe = useBreathe();
  return (
    <Pressable
      // let the pulse play before the screen changes
      onPress={() => setTimeout(onPress, 160)}
      onPressIn={p.onPressIn}
      onPressOut={p.onPressOut}
      accessibilityRole="button">
      {children({ scale: p.scale, breathe, ringStyle: p.ringStyle })}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAFF', // the mockup's page colour
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp(16),
    paddingTop: wp(43), // a row of planes above the header (mockup)
    paddingBottom: 0,
  },
  // David 12.11: «точь-в-точь как на картинке» - every size below is measured
  // on his mockup home_balance_0911 (1 px there = 0.437 dp: the balance card,
  // 823 px wide there, is 360 dp here) and scales with the screen width.
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(13),
    flex: 1,
    marginRight: wp(8),
  },
  avatarWrapper: {
    width: wp(64),
    height: wp(64),
    borderRadius: wp(32),
    position: 'relative',
  },
  avatarImage: {
    width: wp(64),
    height: wp(64),
    borderRadius: wp(32),
    resizeMode: 'cover',
  },
  avatarPlaceholder: {
    width: wp(64),
    height: wp(64),
    borderRadius: wp(32),
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: -wp(2),
    right: -wp(3),
    width: wp(24),
    height: wp(24),
    borderRadius: wp(12),
    backgroundColor: '#1E88E5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  // page-coloured backing: the plane lattice slides under the name and the
  // greeting like under the buttons, never across the letters (David 12.11:
  // planes must not blend into other elements)
  profileTextColumn: {
    justifyContent: 'center',
    flexShrink: 1,
    backgroundColor: '#F7FAFF',
    borderRadius: wp(8),
    paddingHorizontal: wp(4),
    paddingVertical: wp(2),
    marginLeft: -wp(4),
  },
  nicknameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(12),
  },
  welcomeText: {
    fontFamily: HOME_MED,
    fontSize: exact(13),
    color: NAVY,
    marginTop: wp(2),
  },
  welcomeBrand: {
    fontFamily: HOME_BOLD,
  },
  nicknameText: {
    fontFamily: HOME_BOLD,
    fontSize: exact(17),
    color: NAVY,
    flexShrink: 1,
  },
  // Caps a long nickname to ~8 characters wide and fades the cut edge into
  // the screen background instead of a hard clip or "…", so it reads as
  // "continues off-screen" rather than truncated.
  nicknameClip: {
    maxWidth: wp(100),
    overflow: 'hidden',
  },
  nicknameFade: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: wp(22),
  },
  nicknameInput: {
    fontFamily: HOME_BOLD,
    fontSize: exact(17),
    color: NAVY,
    borderBottomWidth: 1.5,
    borderBottomColor: '#0EA5E9',
    minWidth: wp(100),
    paddingVertical: hp(2),
    paddingHorizontal: wp(2),
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(9.5),
  },
  // round white buttons with a soft blue glow
  settingsIconButton: {
    width: wp(42),
    height: wp(42),
    borderRadius: wp(21),
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E4EEFF',
    shadowColor: '#2F7BFF',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 9,
    elevation: 6,
  },
  donateIconButton: {
    width: wp(52),
    height: wp(52),
    justifyContent: 'center',
    alignItems: 'center',
  },
  donateIcon: {
    width: wp(50),
    height: wp(50),
  },
  languageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    width: wp(56),
    height: wp(42),
    borderRadius: wp(21),
    gap: wp(5),
    borderWidth: 1,
    borderColor: '#E4EEFF',
    shadowColor: '#2F7BFF',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 9,
    elevation: 6,
  },
  languageText: {
    fontFamily: HOME_BOLD,
    fontSize: exact(12.35),
    color: NAVY,
  },
  balanceCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: wp(16),
    paddingVertical: hp(10),
    borderRadius: wp(16),
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  balanceLabel: {
    fontSize: fontSize(11),
    color: '#64748B',
    fontWeight: '600',
    marginBottom: hp(2),
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  balanceAmount: {
    fontSize: fontSize(20),
    fontWeight: '700',
    color: '#0EA5E9',
  },
  bannerSection: {
    paddingHorizontal: wp(16),
    paddingTop: wp(14),
  },
  // the tile art carries its own glow margin, so no gap and a hair of overhang
  tilesRow: {
    flexDirection: 'row',
    marginTop: hp(10),
    marginHorizontal: -wp(4),
  },
  cardSection: {
    paddingHorizontal: wp(16),
    paddingTop: hp(14),
  },
  esimCard: {
    marginHorizontal: wp(16),
    marginTop: hp(14),
  },
  quickRow: {
    flexDirection: 'row',
    paddingHorizontal: wp(12),
  },
  balanceBanner: {
    width: '100%',
    borderRadius: wp(20),
    overflow: 'hidden',
    backgroundColor: '#38BDF8',
  },
  balanceBannerContent: {
    paddingHorizontal: wp(20),
    paddingVertical: hp(20),
  },
  balanceBannerImage: {
    borderRadius: wp(20),
  },
  balanceLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: hp(10),
  },
  balanceBannerLabel: {
    fontSize: fontSize(15),
    fontWeight: '600',
    color: '#FFFFFF',
  },
  balanceAmountRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: wp(6),
    marginBottom: hp(6),
  },
  balanceBannerAmount: {
    fontSize: responsive({ xs: fontSize(32), sm: fontSize(36), default: fontSize(40) }),
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: responsive({ xs: fontSize(36), sm: fontSize(40), default: fontSize(44) }),
  },
  balanceBannerUnit: {
    fontSize: fontSize(20),
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: hp(4),
  },
  balanceBannerHint: {
    maxWidth: '65%',
    fontSize: fontSize(13),
    lineHeight: fontSize(18),
    color: 'rgba(255, 255, 255, 0.92)',
    fontWeight: '500',
    marginBottom: hp(18),
  },
  // bottoms aligned: the taller ad tab grows upwards next to "Купить TWA"
  balanceButtonsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: wp(10),
  },
  // Left: David's slot for advertisers. It reaches wp(10) into the card's
  // wp(20) padding (still rounded, not cut at the edge) so "Ваша реклама"
  // fits; flexBasis gives that wp(10) back, so "Купить TWA" keeps its width.
  advertiseSlot: {
    flexGrow: 0.8,
    flexShrink: 1,
    flexBasis: wp(10),
    justifyContent: 'center',
    marginLeft: -wp(10),
  },
  buyButtonSlot: {
    flex: 1.2,
    justifyContent: 'center',
  },
  shopSection: {
    paddingHorizontal: wp(16),
    paddingTop: hp(14),
  },
  shopCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(12),
    backgroundColor: '#EAF4FD',
    borderRadius: wp(18),
    paddingHorizontal: wp(16),
    paddingVertical: hp(14),
    borderWidth: 1,
    borderColor: '#D6EAFB',
  },
  shopIconBox: {
    width: wp(48),
    height: wp(48),
    borderRadius: wp(14),
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shopTextBox: {
    flex: 1,
  },
  shopTitle: {
    fontSize: fontSize(16),
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: hp(2),
  },
  shopSubtitle: {
    fontSize: fontSize(13),
    color: '#64748B',
    fontWeight: '500',
  },
  // mockup: under the three tiles a row of planes, then the wheel
  // (David 12.11: «под ними помещается самолётик... этот отступ нужно вернуть»)
  wheelSection: {
    paddingHorizontal: wp(16),
    paddingTop: wp(34),
  },
  wheelBanner: {
    width: '100%',
    minHeight: hp(150),
    borderRadius: wp(20),
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#7C3AED',
  },
  wheelBannerContent: {
    padding: wp(20),
  },
  wheelBannerImage: {
    // both sides set: a local image without them takes the file's own size on Android
    width: '100%',
    height: '100%',
    borderRadius: wp(20),
  },
  wheelTitle: {
    fontSize: fontSize(19),
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: hp(10),
    maxWidth: '65%',
  },
  wheelAdSlot: {
    marginBottom: hp(10),
  },
  playNowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: wp(4),
    backgroundColor: '#FFFFFF',
    paddingHorizontal: wp(16),
    paddingVertical: hp(10),
    borderRadius: wp(18),
  },
  playNowButtonText: {
    fontSize: fontSize(13),
    fontWeight: '700',
    color: '#1E293B',
  },
  section: {
    paddingTop: hp(24),
  },
  adBannerSlot: {
    marginTop: hp(16),
    marginBottom: hp(4),
    alignItems: 'center',
  },
  // same page-coloured backing as the header text (planes pass under it)
  sectionTitleWrap: {
    alignSelf: 'flex-start',
    marginLeft: wp(12),
    marginBottom: hp(12),
    paddingHorizontal: wp(4),
    paddingVertical: wp(2),
    borderRadius: wp(8),
    backgroundColor: '#F7FAFF',
  },
  sectionTitle: {
    fontSize: fontSize(20),
    fontWeight: '700',
    color: '#1E293B',
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: wp(16),
    gap: wp(12),
    justifyContent: 'space-between',
  },
  singleCardContainer: {
    paddingHorizontal: wp(16),
  },
  actionCard: {
    flex: 1,
    minWidth: wp(150),
    marginBottom: hp(4),
  },
  fullWidthCard: {
    width: '100%',
  },
  cardGradient: {
    width: '100%',
    height: hp(140),
    borderRadius: wp(20),
    padding: wp(16),
    justifyContent: 'space-between',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  cardSolid: {
    width: '100%',
    height: 140,
    borderRadius: 20,
    padding: 16,
    justifyContent: 'space-between',
    backgroundColor: '#0EA5E9',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  cardIcon: {
    width: wp(56),
    height: wp(56),
    borderRadius: wp(16),
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardIconWithLogo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 4,
  },
  goldenLogo: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  cardTitle: {
    fontSize: fontSize(17),
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: hp(2),
  },
  cardTitleDark: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0369A1',
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: fontSize(13),
    color: '#FFFFFF',
    opacity: 0.9,
    fontWeight: '500',
  },
  cardSubtitleDark: {
    fontSize: 13,
    color: '#0EA5E9',
    fontWeight: '500',
  },
  gamesContainer: {
    marginHorizontal: wp(16),
    backgroundColor: '#FFFFFF',
    borderRadius: wp(20),
    overflow: 'hidden',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  gameItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(16),
    paddingVertical: hp(14),
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: wp(12),
  },
  gameItemLast: {
    borderBottomWidth: 0,
  },
  quickActionIconBox: {
    width: wp(48),
    height: wp(48),
    borderRadius: wp(14),
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  facebookIconBox: {
    backgroundColor: '#E7F0FE',
  },
  topsIconBox: {
    backgroundColor: '#F1E9FE',
  },
  gameInfo: {
    flex: 1,
  },
  gameTitle: {
    fontSize: fontSize(16),
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: hp(2),
  },
  gameSubtitle: {
    fontSize: fontSize(13),
    color: '#64748B',
    fontWeight: '500',
  },
  newBadge: {
    paddingHorizontal: wp(8),
    paddingVertical: hp(3),
    borderRadius: wp(20),
  },
  newBadgeText: {
    fontSize: fontSize(11),
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  soonBadge: {
    paddingHorizontal: wp(10),
    paddingVertical: hp(4),
    borderRadius: wp(20),
    backgroundColor: '#E2E8F0',
    marginRight: wp(6),
  },
  soonBadgeText: {
    fontSize: fontSize(11),
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 0.5,
  },
  gameItemDisabled: {
    opacity: 0.65,
  },
  gameTitleDisabled: {
    color: '#94A3B8',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: wp(16),
    backgroundColor: '#FFFFFF',
    paddingVertical: hp(14),
    borderRadius: wp(16),
    gap: wp(10),
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  logoutButtonText: {
    fontSize: fontSize(16),
    fontWeight: '600',
    color: '#0EA5E9',
  },
  deleteAccountButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: wp(16),
    marginTop: hp(12),
    paddingVertical: hp(14),
    borderRadius: wp(16),
    gap: wp(10),
  },
  deleteAccountButtonText: {
    fontSize: fontSize(14),
    fontWeight: '500',
    color: '#EF4444',
  },
});
