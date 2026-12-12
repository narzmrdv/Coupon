const { withAppBuildGradle } = require('expo/config-plugins');

/**
 * Adds the Appodeal Android SDK core plus its AdMob / Unity Ads / IAB
 * adapters to android/app/build.gradle. Appodeal is now the sole mediation
 * layer for rewarded video — AdMob and Unity Ads are mediated INSIDE
 * Appodeal (same ad accounts, one auction) rather than run as separate
 * parallel SDKs, so their adapters belong here. AppLovin was dropped from
 * the mix (user's call — setting up a real AppLovin MAX account/zone turned
 * out to be more hassle than it's worth for now). Versions taken from
 * Appodeal's own demo app (github.com/appodeal/appodeal-android-sdk,
 * banner/build.gradle) for the matching SDK 4.3.0 family — update together
 * if Gradle sync fails. The maven repo itself (artifactory.appodeal.com) is
 * added via app.config.ts's expo-build-properties extraMavenRepos, not here.
 */
function withAppodealAndroid(config) {
  return withAppBuildGradle(config, (mod) => {
    if (mod.modResults.language !== 'groovy') {
      return mod;
    }
    let contents = mod.modResults.contents;
    if (contents.includes('appodeal-ads-sdk')) {
      return mod;
    }
    if (!contents.includes('dependencies {')) {
      return mod;
    }
    contents = contents.replace(
      /dependencies\s*\{/,
      `dependencies {
    // appodeal-ads-sdk (see doc.md — update versions if Gradle sync fails)
    implementation 'com.appodeal.ads.sdk:core:4.3.0'
    implementation 'com.appodeal.ads.sdk.adapters:iab:1.8.1.0'
    implementation 'com.appodeal.ads.sdk.adapters:admob:25.2.0.0'
    implementation 'com.appodeal.ads.sdk.adapters:unity_ads:4.17.0.0'`
    );
    mod.modResults.contents = contents;
    return mod;
  });
}

module.exports = withAppodealAndroid;
