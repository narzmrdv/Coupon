import { Platform } from 'react-native';

const PRODUCTION_APP_KEY_ANDROID = '27d89b88eb2f908c145a57a387ff940b33f515d4c7ba99a4';
const PRODUCTION_APP_KEY_IOS = '1b60845d269fbaec933caede41771d0bb89794569e8f0872';

export function getAppodealAppKey(): string | undefined {
  if (Platform.OS === 'android') {
    const fromEnv = process.env.EXPO_PUBLIC_APPODEAL_APP_KEY_ANDROID?.trim();
    return fromEnv && fromEnv.length > 0 ? fromEnv : PRODUCTION_APP_KEY_ANDROID;
  }
  if (Platform.OS === 'ios') {
    const fromEnv = process.env.EXPO_PUBLIC_APPODEAL_APP_KEY_IOS?.trim();
    return fromEnv && fromEnv.length > 0 ? fromEnv : PRODUCTION_APP_KEY_IOS;
  }
  return undefined;
}
