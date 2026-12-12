import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Pause, Play } from 'lucide-react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { wp, hp, fontSize } from '@/shared/lib/responsive';

function formatTime(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  return `${m}:${(s % 60).toString().padStart(2, '0')}`;
}

type Props = {
  uri: string;
  /** Matches the message bubble it sits in — tinted play button on the
   *  user's own (blue) bubble, solid blue on the support (white) bubble. */
  tone: 'user' | 'support';
};

export function VoiceMessageBubble({ uri, tone }: Props) {
  const player = useAudioPlayer(uri);
  const status = useAudioPlayerStatus(player);

  // Rewind once playback reaches the end so the next tap plays from the start.
  useEffect(() => {
    if (status.didJustFinish) {
      player.pause();
      player.seekTo(0);
    }
  }, [status.didJustFinish, player]);

  const toggle = () => {
    if (status.playing) {
      player.pause();
    } else {
      player.play();
    }
  };

  const remaining = status.duration > 0 ? status.duration - status.currentTime : 0;
  const progress = status.duration > 0 ? status.currentTime / status.duration : 0;
  const iconColor = tone === 'user' ? '#FFFFFF' : '#0EA5E9';
  const trackColor = tone === 'user' ? 'rgba(255,255,255,0.3)' : '#E2E8F0';
  const fillColor = tone === 'user' ? '#FFFFFF' : '#0EA5E9';
  const textColor = tone === 'user' ? '#FFFFFF' : '#1E293B';

  return (
    <Pressable onPress={toggle} style={styles.row} accessibilityRole="button">
      <View style={[styles.playBtn, tone === 'user' && styles.playBtnUser]}>
        {status.playing ? (
          <Pause size={wp(16)} color={iconColor} fill={iconColor} />
        ) : (
          <Play size={wp(16)} color={iconColor} fill={iconColor} />
        )}
      </View>
      <View style={styles.trackWrap}>
        <View style={[styles.track, { backgroundColor: trackColor }]}>
          <View style={[styles.fill, { backgroundColor: fillColor, width: `${progress * 100}%` }]} />
        </View>
      </View>
      <Text style={[styles.time, { color: textColor }]}>
        {formatTime(status.playing || status.currentTime > 0 ? remaining : status.duration)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(10),
    minWidth: wp(180),
    paddingVertical: hp(2),
  },
  playBtn: {
    width: wp(32),
    height: wp(32),
    borderRadius: wp(16),
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtnUser: { backgroundColor: 'rgba(255,255,255,0.22)' },
  trackWrap: { flex: 1, justifyContent: 'center' },
  track: { height: 3, borderRadius: 2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2 },
  time: { fontSize: fontSize(12), fontWeight: '600', minWidth: wp(32) },
});
