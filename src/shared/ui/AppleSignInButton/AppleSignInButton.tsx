import React, { useState } from 'react';
import { Platform, View, StyleSheet } from 'react-native';
import {
  AppleAuthenticationButton,
  AppleAuthenticationButtonType,
  AppleAuthenticationButtonStyle,
} from 'expo-apple-authentication';
import { useLanguage, useAppleAuth } from '../../lib/hooks';
import { signInWithApple } from '../../lib/auth/appleAuth';
import { wp, hp } from '../../lib/responsive';
import { AppAlert, useAppAlert } from '../AppAlert';

/**
 * iOS-only, same self-contained shape as GoogleSignInButton (owns the whole
 * tap-to-signed-in flow; RootNavigator picks up the auth-state change on its
 * own). Renders nothing on Android/web — Apple Sign In isn't available
 * there, and Apple requires using their own button component, not a custom
 * one, when it is offered.
 */
export const AppleSignInButton: React.FC = () => {
  const { t } = useLanguage();
  const appleAuthMutation = useAppleAuth();
  const [signingIn, setSigningIn] = useState(false);
  const { showAlert, alertProps } = useAppAlert();

  if (Platform.OS !== 'ios') {
    return null;
  }

  const handlePress = async () => {
    if (signingIn || appleAuthMutation.isPending) return;
    setSigningIn(true);
    try {
      const result = await signInWithApple();
      switch (result.status) {
        case 'success':
          await appleAuthMutation.mutateAsync({
            identityToken: result.identityToken,
            fullName: result.fullName,
          });
          break;
        case 'cancelled':
        case 'unavailable':
          break; // nothing to show — user backed out, or the device can't offer it
        case 'error':
          showAlert(t.common.error, result.message || t.auth.apple.signInFailed);
          break;
      }
    } catch (error: any) {
      if (error?.statusCode === 403) {
        showAlert(t.common.error, t.auth.apple.accountBlocked);
      } else {
        const detail = [error?.message, error?.requestUrl].filter(Boolean).join(' — ');
        showAlert(t.common.error, detail || t.auth.apple.signInFailed);
      }
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <AppleAuthenticationButton
        buttonType={AppleAuthenticationButtonType.CONTINUE}
        buttonStyle={AppleAuthenticationButtonStyle.BLACK}
        cornerRadius={wp(16)}
        style={styles.button}
        onPress={() => void handlePress()}
      />
      <AppAlert {...alertProps} />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { marginTop: hp(12) },
  button: { width: '100%', height: hp(56) },
});
