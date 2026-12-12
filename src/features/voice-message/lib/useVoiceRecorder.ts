import { useCallback } from 'react';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';

/** Records one voice message at a time — start(), then stopAndGetUri() (or
 *  cancel() to discard) when the user taps again. */
export function useVoiceRecorder() {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const state = useAudioRecorderState(recorder, 250);

  const start = useCallback(async (): Promise<boolean> => {
    const { granted } = await requestRecordingPermissionsAsync();
    if (!granted) return false;
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
    return true;
  }, [recorder]);

  const stopAndGetUri = useCallback(async (): Promise<string | null> => {
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false });
    return recorder.uri;
  }, [recorder]);

  const cancel = useCallback(() => {
    void recorder.stop();
    void setAudioModeAsync({ allowsRecording: false });
  }, [recorder]);

  return {
    isRecording: state.isRecording,
    durationSec: Math.floor(state.durationMillis / 1000),
    start,
    stopAndGetUri,
    cancel,
  };
}
