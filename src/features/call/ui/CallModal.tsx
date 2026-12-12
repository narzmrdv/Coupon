import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Mic, MicOff, Phone, PhoneOff } from 'lucide-react-native';
import { wp, hp, fontSize } from '@/shared/lib/responsive';
import type { CallStatus } from '@/shared/types/call';

type Copy = {
  connecting: string;
  ended: string;
  error: string;
  close: string;
  supportName: string;
};

type Props = {
  status: CallStatus;
  staffName: string | null;
  muted: boolean;
  durationSec: number;
  copy: Copy;
  onHangup: () => void;
  onToggleMute: () => void;
  onDismiss: () => void;
};

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function initialOf(name: string): string {
  return (name.trim()[0] ?? '?').toUpperCase();
}

/** The soft pulsing ring behind the avatar while a call is connecting/live. */
function PulseRing({ active, color }: { active: boolean; color: string }) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    if (!active) return;
    const loop = Animated.loop(
      Animated.parallel([
        Animated.timing(scale, {
          toValue: 1.35,
          duration: 1600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 1600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );
    scale.setValue(1);
    opacity.setValue(0.5);
    loop.start();
    return () => loop.stop();
  }, [active, scale, opacity]);

  if (!active) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.pulseRing,
        { borderColor: color, transform: [{ scale }], opacity },
      ]}
    />
  );
}

/**
 * Only covers the in-call and just-ended states — ringing and the
 * Answer/Decline screen are the OS's own CallKit/Core-Telecom UI, not this
 * component (see useCall). Shown while status is 'connecting' | 'connected'
 * | 'ended' | 'error'; 'idle' renders nothing.
 */
export function CallModal({ status, staffName, muted, durationSec, copy, onHangup, onToggleMute, onDismiss }: Props) {
  const visible = status !== 'idle';
  const isConnecting = status === 'connecting';
  const isConnected = status === 'connected';
  const isTerminal = status === 'ended' || status === 'error';
  const isError = status === 'error';
  const name = staffName ?? copy.supportName;

  const statusLabel =
    status === 'connecting' ? copy.connecting : status === 'ended' ? copy.ended : status === 'error' ? copy.error : '';

  const accent = isError ? '#F87171' : '#38BDF8';

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={isConnected ? onHangup : onDismiss}>
      <LinearGradient colors={['#0B1222', '#111C3A', '#1B1040']} style={styles.fill}>
        <View pointerEvents="none" style={styles.glowTop} />
        <View pointerEvents="none" style={styles.glowBottom} />

        <View style={styles.center}>
          <View style={styles.avatarWrap}>
            <PulseRing active={isConnecting || isConnected} color={accent} />
            <LinearGradient
              colors={isError ? ['#F87171', '#B91C1C'] : ['#38BDF8', '#0E63B0']}
              style={styles.avatar}>
              {staffName ? (
                <Text style={styles.avatarInitial}>{initialOf(name)}</Text>
              ) : (
                <Phone size={wp(40)} color="#FFFFFF" strokeWidth={2} />
              )}
            </LinearGradient>
          </View>

          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>

          <View style={[styles.statusPill, isConnected && styles.statusPillLive]}>
            {isConnected && <View style={styles.liveDot} />}
            <Text style={[styles.statusText, isConnected && styles.statusTextLive]}>
              {isConnected ? formatDuration(durationSec) : statusLabel}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          {isConnected && (
            <View style={styles.connectedRow}>
              <View style={styles.actionCol}>
                <Pressable
                  onPress={onToggleMute}
                  accessibilityRole="button"
                  style={[styles.actionBtn, muted && styles.actionBtnOn]}>
                  {muted ? (
                    <MicOff size={wp(24)} color="#FFFFFF" strokeWidth={2.2} />
                  ) : (
                    <Mic size={wp(24)} color="#FFFFFF" strokeWidth={2.2} />
                  )}
                </Pressable>
              </View>
              <View style={styles.actionCol}>
                <Pressable
                  onPress={onHangup}
                  accessibilityRole="button"
                  style={[styles.actionBtn, styles.endBtn]}>
                  <PhoneOff size={wp(28)} color="#FFFFFF" strokeWidth={2.2} />
                </Pressable>
              </View>
            </View>
          )}

          {isTerminal && (
            <Pressable onPress={onDismiss} accessibilityRole="button" style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>{copy.close}</Text>
            </Pressable>
          )}
        </View>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'space-between', paddingVertical: hp(80) },
  glowTop: {
    position: 'absolute',
    top: -wp(80),
    left: -wp(40),
    width: wp(260),
    height: wp(260),
    borderRadius: wp(130),
    backgroundColor: 'rgba(56,189,248,0.18)',
  },
  glowBottom: {
    position: 'absolute',
    bottom: -wp(100),
    right: -wp(60),
    width: wp(260),
    height: wp(260),
    borderRadius: wp(130),
    backgroundColor: 'rgba(139,92,246,0.16)',
  },
  center: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  avatarWrap: {
    width: wp(112),
    height: wp(112),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(20),
  },
  pulseRing: {
    position: 'absolute',
    width: wp(112),
    height: wp(112),
    borderRadius: wp(56),
    borderWidth: 2,
  },
  avatar: {
    width: wp(92),
    height: wp(92),
    borderRadius: wp(46),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 10,
  },
  avatarInitial: { fontSize: fontSize(36), fontWeight: '900', color: '#FFFFFF' },
  name: {
    fontSize: fontSize(23),
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: hp(12),
    maxWidth: '80%',
    textAlign: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(7),
    paddingHorizontal: wp(16),
    paddingVertical: hp(7),
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  statusPillLive: { backgroundColor: 'rgba(34,197,94,0.14)' },
  liveDot: { width: wp(7), height: wp(7), borderRadius: wp(4), backgroundColor: '#22C55E' },
  statusText: { fontSize: fontSize(15), fontWeight: '700', color: '#94A3B8' },
  statusTextLive: { color: '#86EFAC', fontVariant: ['tabular-nums'] },
  actions: { alignItems: 'center', paddingHorizontal: wp(24) },
  connectedRow: { flexDirection: 'row', alignItems: 'center', gap: wp(36) },
  actionCol: { alignItems: 'center', gap: hp(8) },
  actionBtn: {
    width: wp(64),
    height: wp(64),
    borderRadius: wp(32),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  actionBtnOn: { backgroundColor: 'rgba(255,255,255,0.28)' },
  endBtn: { backgroundColor: '#EF4444', borderColor: 'transparent' },
  primaryBtn: {
    backgroundColor: '#0EA5E9',
    borderRadius: wp(16),
    paddingVertical: hp(16),
    paddingHorizontal: wp(48),
    alignItems: 'center',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
  },
  primaryBtnText: { fontSize: fontSize(16), fontWeight: '800', color: '#FFFFFF' },
});
