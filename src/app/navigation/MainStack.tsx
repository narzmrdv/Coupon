import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { NavigatorScreenParams } from '@react-navigation/native';
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, FileText, MessageCircle, CalendarClock, Plane } from 'lucide-react-native';
import { useLanguage } from '../../shared/lib/hooks';

// Импортируем экраны
import { HomePage } from '../../pages/main/HomePage';
import { DocumentsScreen } from '../../pages/main/DocumentsScreen';
import { ChatScreen } from '../../pages/main/ChatScreen';
import { wp, hp } from '../../shared/lib/responsive';
import { BonusShopScreen } from '../../pages/main/BonusShopScreen';
import { CharityScreen } from '../../pages/main/CharityScreen';
import { MyPurchasesScreen } from '../../pages/main/MyPurchasesScreen';
import { SettingsScreen } from '../../pages/main/SettingsScreen';
import { LuckyTicketScreen } from '../../pages/main/LuckyTicketScreen';
import { PrizeWheelScreen } from '../../pages/main/PrizeWheelScreen';
import { MysteryBoxScreen } from '../../pages/main/MysteryBoxScreen';
import { TopUpScreen } from '../../pages/main/TopUpScreen';
import { PaymentWebViewScreen } from '../../pages/main/PaymentWebViewScreen';
import { InstallmentCalculatorScreen } from '../../pages/main/InstallmentCalculatorScreen';
import { TourPaymentScreen } from '../../pages/main/TourPaymentScreen';
import { InstallmentScheduleScreen } from '../../pages/main/InstallmentScheduleScreen';
import { InstallmentPaymentDetailsScreen } from '../../pages/main/InstallmentPaymentDetailsScreen';
import { InstallmentsListScreen } from '../../pages/main/InstallmentsListScreen';
import { TopPlayersScreen } from '../../pages/main/TopPlayersScreen';
import { EsimScreen } from '../../pages/main/EsimScreen';
import { withScreenErrorBoundary } from '../../shared/ui/ScreenErrorBoundary';
import { withScreenLoader } from '../../shared/ui/ScreenLoader/ScreenLoader';

const SafeHomePage = withScreenErrorBoundary(withScreenLoader(HomePage));
const SafeChatScreen = withScreenErrorBoundary(ChatScreen);
const SafeDocumentsScreen = withScreenErrorBoundary(withScreenLoader(DocumentsScreen));
const SafeBonusShopScreen = withScreenErrorBoundary(withScreenLoader(BonusShopScreen));
const SafeCharityScreen = withScreenErrorBoundary(CharityScreen);
const SafeMyPurchasesScreen = withScreenErrorBoundary(withScreenLoader(MyPurchasesScreen));
const SafeSettingsScreen = withScreenErrorBoundary(SettingsScreen);
const SafeLuckyTicketScreen = withScreenErrorBoundary(LuckyTicketScreen);
const SafeWheelOfFortuneScreen = withScreenErrorBoundary(withScreenLoader(PrizeWheelScreen));
const SafeTopPlayersScreen = withScreenErrorBoundary(withScreenLoader(TopPlayersScreen));
const SafeEsimScreen = withScreenErrorBoundary(withScreenLoader(EsimScreen));
const SafeMysteryBoxScreen = withScreenErrorBoundary(MysteryBoxScreen);
const SafeTopUpScreen = withScreenErrorBoundary(withScreenLoader(TopUpScreen));
const SafePaymentWebViewScreen = withScreenErrorBoundary(PaymentWebViewScreen);
const SafeInstallmentCalculatorScreen = withScreenErrorBoundary(
  withScreenLoader(InstallmentCalculatorScreen)
);
const SafeTourPaymentScreen = withScreenErrorBoundary(withScreenLoader(TourPaymentScreen));
const SafeInstallmentScheduleScreen = withScreenErrorBoundary(
  withScreenLoader(InstallmentScheduleScreen)
);
const SafeInstallmentPaymentDetailsScreen = withScreenErrorBoundary(
  InstallmentPaymentDetailsScreen
);
const SafeInstallmentsListScreen = withScreenErrorBoundary(
  withScreenLoader(InstallmentsListScreen)
);

export type MainTabParamList = {
  Home: undefined;
  Documents: undefined;
  // Purely decorative slot in the middle of the tab bar (branding, not a
  // real destination) — see its tabBarButton override below for why it can
  // never actually be navigated to.
  Decoration: undefined;
  Chat: { draftMessage?: string } | undefined;
  Installments: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  BonusShop: undefined;
  Charity: undefined;
  MyPurchases: undefined;
  Settings: undefined;
  LuckyTicket: undefined;
  WheelOfFortune: undefined;
  MysteryBox: undefined;
  TopUp: undefined;
  PaymentWebView: { paymentUrl: string; orderReference: string };
  InstallmentCalculator: { tourId?: number; amount?: number } | undefined;
  TourPayment: { tourId?: number; amount?: number } | undefined;
  InstallmentSchedule: { installmentId: string };
  InstallmentPaymentDetails: { installmentId: string; paymentId: string };
  InstallmentsList: undefined;
  TopPlayers: undefined;
  Esim: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const iconSize = wp(23);

// Never actually reachable — its tabBarButton (below) renders a plain View
// with no press handler, so this component never mounts. Still required
// because Tab.Screen needs *some* component reference.
function DecorationTabPlaceholder() {
  return null;
}

/**
 * TabNavigator - нижние табы
 */
function TabNavigator() {
  const { t } = useLanguage();
  // getBottomSpace() only ever returns a real value on iOS — on Android it's
  // hardcoded to 0, which left this bar sitting flush with the screen edge
  // and getting covered by the phone's own nav bar (3-button or gesture).
  // Real insets from safe-area-context report the actual system bar height
  // on both platforms, so the tab bar can reserve space above it instead.
  // The app's own bar, as it was (13.11, from the team: «документы, чат,
  // оплата - всё четко подписано, ничего менять не нужно было»).
  const insets = useSafeAreaInsets();
  const tabBarStyle = {
    ...styles.tabBar,
    height: hp(72) + insets.bottom - 5,
    paddingBottom: hp(8) + insets.bottom,
  };

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle,
        tabBarActiveTintColor: '#0EA5E9',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarShowLabel: true,
        tabBarLabelStyle: styles.tabBarLabel,
      }}>
      <Tab.Screen
        name="Home"
        component={SafeHomePage}
        options={{
          tabBarLabel: t.common.navHome,
          tabBarIcon: ({ color }) => <Home size={iconSize} color={color} strokeWidth={2} />,
        }}
      />
      <Tab.Screen
        name="Documents"
        component={SafeDocumentsScreen}
        options={{
          tabBarLabel: t.common.navDocuments,
          tabBarIcon: ({ color }) => <FileText size={iconSize} color={color} strokeWidth={2} />,
        }}
      />
      <Tab.Screen
        name="Decoration"
        component={DecorationTabPlaceholder}
        options={{
          // 13.11, from the team: the app's blue circle with the white plane
          // and its thin white ring. Its centre sits on the line through the
          // other icons' centres (it is laid out as a tab: icon slot + blank
          // label), so it stands level with them; it may reach the bar's top
          // edge. Not pressable yet: a video guide will be linked here later.
          tabBarLabel: ' ',
          tabBarIcon: () => (
            <View style={styles.centerSlot}>
              <View style={styles.centerCircle}>
                <Plane size={wp(24)} color="#FFFFFF" strokeWidth={2} />
              </View>
            </View>
          ),
          tabBarButton: (props) => (
            <View style={props.style} pointerEvents="none" accessible={false}>
              {props.children}
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Chat"
        component={SafeChatScreen}
        options={{
          tabBarLabel: t.common.navChat,
          tabBarIcon: ({ color }) => (
            <MessageCircle size={iconSize} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tab.Screen
        name="Installments"
        component={SafeInstallmentsListScreen}
        options={{
          tabBarLabel: t.common.navInstallments,
          tabBarIcon: ({ color }) => (
            <CalendarClock size={iconSize} color={color} strokeWidth={2} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

/**
 * MainStack - основной стек навигации приложения
 * Содержит табы и дополнительные экраны
 */
export default function MainStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen name="BonusShop" component={SafeBonusShopScreen} />
      <Stack.Screen name="Charity" component={SafeCharityScreen} />
      <Stack.Screen name="MyPurchases" component={SafeMyPurchasesScreen} />
      <Stack.Screen name="Settings" component={SafeSettingsScreen} />
      <Stack.Screen name="LuckyTicket" component={SafeLuckyTicketScreen} />
      <Stack.Screen
        name="WheelOfFortune"
        component={SafeWheelOfFortuneScreen}
        options={{ animation: 'fade', animationDuration: 260 }}
      />
      <Stack.Screen
        name="MysteryBox"
        component={SafeMysteryBoxScreen}
        options={{ animation: 'none' }}
      />
      <Stack.Screen name="TopUp" component={SafeTopUpScreen} />
      <Stack.Screen name="PaymentWebView" component={SafePaymentWebViewScreen} />
      <Stack.Screen name="InstallmentCalculator" component={SafeInstallmentCalculatorScreen} />
      <Stack.Screen name="TourPayment" component={SafeTourPaymentScreen} />
      <Stack.Screen name="InstallmentSchedule" component={SafeInstallmentScheduleScreen} />
      <Stack.Screen
        name="InstallmentPaymentDetails"
        component={SafeInstallmentPaymentDetailsScreen}
      />
      <Stack.Screen name="InstallmentsList" component={SafeInstallmentsListScreen} />
      <Stack.Screen name="TopPlayers" component={SafeTopPlayersScreen} />
      <Stack.Screen name="Esim" component={SafeEsimScreen} />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 0,
    height: hp(72),
    paddingTop: hp(4),
    paddingBottom: hp(8),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  // the size of a tab icon; the circle is centred on it and overflows it
  centerSlot: {
    width: iconSize,
    height: iconSize,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  centerCircle: {
    position: 'absolute',
    width: wp(52),
    height: wp(52),
    borderRadius: wp(26),
    backgroundColor: '#0EA5E9',
    alignItems: 'center',
    justifyContent: 'center',
    // a thin white ring sets it off a little, as on the app's button
    borderWidth: 3,
    borderColor: '#FFFFFF',
    // shadow only under the circle (the reference): pushed down and short,
    // so the ring's top edge stays clean
    shadowColor: '#0EA5E9', // a light, bluish shadow
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 3,
    elevation: 3,
  },
  tabBarLabel: {
    fontSize: wp(11),
    fontWeight: '600',
  },
});
