import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { RootStackParamList } from '../../shared/types/navigation';
import { useIsAuthenticated } from '../../shared/lib/hooks';
import { registerForPushNotifications } from '../../shared/lib/notifications/pushService';
import { socketService } from '../../shared/lib/socket/socketService';

// Импортируем навигаторы и экраны
import AuthStack from './AuthStack';
import MainStack from './MainStack';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { data: isAuthenticated, isLoading } = useIsAuthenticated();

  // Needs a valid JWT (the register-token request is authenticated), so
  // this only fires once the user is actually logged in — not on the auth
  // screens.
  useEffect(() => {
    if (isAuthenticated) {
      void registerForPushNotifications();
    }
  }, [isAuthenticated]);

  // Chat socket stays connected for the app's whole logged-in lifetime, not
  // just while the Chat screen is open — an incoming call needs to reach
  // the tourist no matter which screen they're on (see useCall).
  useEffect(() => {
    if (isAuthenticated) {
      void socketService.connect();
      return () => socketService.disconnect();
    }
  }, [isAuthenticated]);

  // Показываем загрузку пока проверяем авторизацию
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'fade',
      }}
      initialRouteName={isAuthenticated ? 'MainStack' : 'AuthStack'}>
      {isAuthenticated ? (
        <Stack.Screen name="MainStack" component={MainStack} />
      ) : (
        <Stack.Screen name="AuthStack" component={AuthStack} />
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});
