const { withAppDelegate } = require('expo/config-plugins');
const { mergeContents } = require('@expo/config-plugins/build/utils/generateCode');

/**
 * `@livekit/react-native`'s native setup (encoder factories, audio
 * processing module, the iOS NWPathMonitor/DTLS field-trial fixes) has no
 * Expo Modules autolinking — it only ships as a manual AppDelegate call
 * (see its README). This injects that call into the generated Swift
 * AppDelegate so EAS's cloud prebuild doesn't need a checked-in ios/ folder.
 * No-ops (doesn't throw) if a future Expo template doesn't match, same as
 * this project's other custom plugins.
 */
function withLiveKitIOS(config) {
  return withAppDelegate(config, (mod) => {
    if (mod.modResults.language !== 'swift') {
      return mod;
    }
    let contents = mod.modResults.contents;

    // mergeContents throws (crashing the whole prebuild) when its anchor
    // doesn't match, so each insertion is wrapped individually — a future
    // template change should drop that one LiveKit call, not the build,
    // same as this project's other custom plugins.
    try {
      contents = mergeContents({
        src: contents,
        newSrc: 'import livekit_react_native',
        tag: 'livekit-import',
        // SDK 55's template swapped the plain `import Expo` line for
        // Swift's access-level `internal import Expo` — match either.
        anchor: /^(?:internal )?import Expo$/m,
        offset: 1,
        comment: '//',
      }).contents;
    } catch (e) {
      console.warn('[withLiveKitIOS] Could not insert the LiveKit import — AppDelegate template changed:', e.message);
    }

    // "Place this above any other RN related initialization" (LiveKit docs) —
    // anchored right on the method signature itself so it lands before the
    // existing body, regardless of what that body already does. The
    // signature now wraps across multiple lines (a trailing `= nil` default
    // was added), so the anchor has to span newlines to still match.
    try {
      contents = mergeContents({
        src: contents,
        newSrc: '    LivekitReactNative.setup()',
        tag: 'livekit-setup',
        anchor: /didFinishLaunchingWithOptions launchOptions:[\s\S]*?\) -> Bool \{/,
        offset: 1,
        comment: '//',
      }).contents;
    } catch (e) {
      console.warn('[withLiveKitIOS] Could not insert the LiveKit setup call — AppDelegate template changed:', e.message);
    }

    mod.modResults.contents = contents;
    return mod;
  });
}

module.exports = withLiveKitIOS;
