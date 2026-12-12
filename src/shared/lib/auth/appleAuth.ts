import { Platform } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';

export type AppleSignInResult =
  | { status: 'success'; identityToken: string; fullName: string | null }
  | { status: 'unavailable' }
  | { status: 'cancelled' }
  | { status: 'error'; message: string };

function formatFullName(name: AppleAuthentication.AppleAuthenticationFullName | null): string | null {
  if (!name) return null;
  const parts = [name.givenName, name.familyName].filter(Boolean);
  return parts.length > 0 ? parts.join(' ') : null;
}

/** Android/web never have this module available — callers gate the button
 *  on Platform.OS themselves, but this guards the flow too either way. */
export async function signInWithApple(): Promise<AppleSignInResult> {
  if (Platform.OS !== 'ios') {
    return { status: 'unavailable' };
  }
  try {
    const isAvailable = await AppleAuthentication.isAvailableAsync();
    if (!isAvailable) {
      return { status: 'unavailable' };
    }

    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    if (!credential.identityToken) {
      return { status: 'error', message: 'Apple did not return an identity token' };
    }

    // fullName (and email) only ever come back non-null on the very first
    // sign-in for this user+app — nothing to do with scopes being denied.
    return {
      status: 'success',
      identityToken: credential.identityToken,
      fullName: formatFullName(credential.fullName),
    };
  } catch (error: any) {
    if (error?.code === 'ERR_REQUEST_CANCELED') {
      return { status: 'cancelled' };
    }
    return { status: 'error', message: error instanceof Error ? error.message : String(error) };
  }
}
