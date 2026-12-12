const { withPodfile } = require('expo/config-plugins');
const { mergeContents } = require('@expo/config-plugins/build/utils/generateCode');

/**
 * Adds the AdMob and Unity Ads mediation adapters to the Podfile. The
 * Appodeal core SDK + IAB adapter don't need this — they're already pulled
 * in automatically via react-native-appodeal's own podspec
 * (RNAppodeal.podspec declares `pod "Appodeal", "4.3.0"` and
 * `pod "AppodealIABAdapter", "3.5.2.0"` as dependencies, so CocoaPods
 * autolinking handles those on its own). AppLovin was dropped from the mix
 * (same call as on Android — see withAppodealAndroid.js).
 *
 * Versions taken from Appodeal's own iOS demo app
 * (github.com/appodeal/appodeal-ios-demo, Podfile) — that demo pins core
 * 4.4.1, one minor ahead of the 4.3.0 our RN wrapper requires, but adapter
 * versions track their underlying third-party SDK rather than Appodeal's
 * own version, so mixing them is expected to work (same approach that
 * worked for Android's admob/unity_ads adapters). Update together if pod
 * install or the Xcode build fails.
 *
 * AppodealGoogleAdMobAdapter 13.5.0.4 requires `Google-Mobile-Ads-SDK =
 * 13.5.0`, but react-native-google-mobile-ads@16.3.3 (exact-pinned — see
 * package.json, kept at this version so Android's AdMob SDK stays
 * untouched) requests `Google-Mobile-Ads-SDK = 13.1.0`, and no Appodeal
 * admob adapter version targets 13.1.0 (checked CocoaPods trunk — oldest
 * available is 12.13.0.0, then straight to 13.5.0.x). RNGoogleMobileAds's
 * own podspec has a documented escape hatch for exactly this — a global
 * Ruby var read before it sets its dependency version — so we override it
 * to 13.5.0 here. This is iOS/Podfile-only; it doesn't touch the npm
 * package version or Android's Gradle dependency at all.
 */
function withAppodealIOS(config) {
  return withPodfile(config, (mod) => {
    if (mod.modResults.language !== 'rb') {
      return mod;
    }
    try {
      mod.modResults.contents = mergeContents({
        src: mod.modResults.contents,
        newSrc: "$RNGoogleMobileAdsSDKVersion = '13.5.0'",
        tag: 'appodeal-ios-gma-version-override',
        anchor: /use_expo_modules!/,
        offset: 0,
        comment: '#',
      }).contents;
    } catch (e) {
      console.warn(
        '[withAppodealIOS] Could not insert the Google-Mobile-Ads-SDK version override — Podfile template changed:',
        e.message
      );
    }
    try {
      mod.modResults.contents = mergeContents({
        src: mod.modResults.contents,
        newSrc:
          "  pod 'AppodealGoogleAdMobAdapter', '13.5.0.4'\n  pod 'AppodealUnityAdapter', '4.20.0.1'",
        tag: 'appodeal-ios-adapters',
        anchor: /use_expo_modules!/,
        offset: 1,
        comment: '#',
      }).contents;
    } catch (e) {
      console.warn(
        '[withAppodealIOS] Could not insert Appodeal adapter pods — Podfile template changed:',
        e.message
      );
    }
    return mod;
  });
}

module.exports = withAppodealIOS;
