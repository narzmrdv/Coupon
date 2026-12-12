import { useCallback, useEffect, useRef, useState } from 'react';
import { Room } from 'livekit-client';
import { AudioSession } from '@livekit/react-native';
import {
  reportIncomingCall,
  reportCallEnded,
  addCallSessionAddedListener,
  addCallAnsweredListener,
  addCallEndedListener,
  endCall as nativeEndCall,
  fulfillIncomingCallConnected,
  failIncomingCallConnected,
  setMuted as nativeSetMuted,
} from 'expo-callkit-telecom';
import { socketService } from '@/shared/lib/socket/socketService';
import { callApi } from '@/entities/call/api/callApi';
import type { CallStatus } from '@/shared/types/call';

function randomId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/**
 * One incoming call, start to finish. Only managers can start a call, and
 * the ring itself is just a socket push (see socketService.onIncomingCall) —
 * reachable only while the tourist's app is connected, not from a killed
 * state (that would need VoIP push, deliberately skipped for now — see
 * chat history). Once the ring arrives, `reportIncomingCall` hands it to
 * expo-callkit-telecom so the user still answers/declines on the native
 * CallKit/Core-Telecom screen, not a custom in-app one; this hook only
 * picks up again once that's answered, to join the LiveKit room.
 */
export function useCall() {
  const [status, setStatus] = useState<CallStatus>('idle');
  const [staffName, setStaffName] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [durationSec, setDurationSec] = useState(0);

  const roomRef = useRef<Room | null>(null);
  const callIdRef = useRef<string | null>(null);
  const nativeSessionIdRef = useRef<string | null>(null);
  const durationTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cleanup = useCallback(() => {
    if (durationTimerRef.current) {
      clearInterval(durationTimerRef.current);
      durationTimerRef.current = null;
    }
    const room = roomRef.current;
    roomRef.current = null;
    room?.disconnect();
    AudioSession.stopAudioSession().catch(() => {});
  }, []);

  useEffect(() => {
    // Correlates CallKit's OS-assigned session id with our own callId, so a
    // backend-sent callEnded (keyed by callId) can tell CallKit to stop
    // ringing (reportCallEnded needs the native id, not ours).
    const sessionAddedSub = addCallSessionAddedListener(({ session }) => {
      if (session.incomingCallEvent?.serverCallId === callIdRef.current) {
        nativeSessionIdRef.current = session.id;
      }
    });

    const answeredSub = addCallAnsweredListener(async ({ id, requestId }) => {
      nativeSessionIdRef.current = id;
      setStatus('connecting');
      try {
        const callId = callIdRef.current;
        if (!callId) throw new Error('No callId for the answered session');

        await AudioSession.startAudioSession();
        const { token, wsUrl } = await callApi.getToken(callId);

        const room = new Room();
        roomRef.current = room;
        await room.connect(wsUrl, token);
        await room.localParticipant.setMicrophoneEnabled(true);

        await fulfillIncomingCallConnected(requestId);
        setStatus('connected');
        setDurationSec(0);
        setMuted(false);
        durationTimerRef.current = setInterval(() => setDurationSec((s) => s + 1), 1000);
      } catch {
        await failIncomingCallConnected(id, requestId).catch(() => {});
        setStatus('error');
        cleanup();
      }
    });

    const endedSub = addCallEndedListener(({ id }) => {
      if (id !== nativeSessionIdRef.current) return;
      setStatus('ended');
      cleanup();
    });

    socketService.onIncomingCall((data) => {
      callIdRef.current = data.callId;
      setStaffName(data.staffName);
      void reportIncomingCall({
        eventId: randomId(),
        serverCallId: data.callId,
        caller: { id: 'staff', displayName: data.staffName },
      });
    });

    socketService.onCallEnded((data) => {
      if (data.callId !== callIdRef.current) return;
      const nativeId = nativeSessionIdRef.current;
      if (nativeId) {
        const reason = data.reason === 'missed' ? 'unanswered' : data.reason === 'error' ? 'failed' : 'remoteEnded';
        void reportCallEnded(nativeId, reason);
      }
      setStatus('ended');
      cleanup();
    });

    return () => {
      sessionAddedSub.remove();
      answeredSub.remove();
      endedSub.remove();
      socketService.off('incomingCall');
      socketService.off('callEnded');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Stop any call audio if the app unmounts mid-call.
  useEffect(() => cleanup, [cleanup]);

  const hangup = useCallback(() => {
    if (nativeSessionIdRef.current) void nativeEndCall(nativeSessionIdRef.current);
    if (callIdRef.current) socketService.hangupCall(callIdRef.current);
    setStatus('ended');
    cleanup();
  }, [cleanup]);

  // Leaves the terminal (ended/error) screen.
  const dismiss = useCallback(() => {
    callIdRef.current = null;
    nativeSessionIdRef.current = null;
    setStatus('idle');
    setStaffName(null);
    setDurationSec(0);
  }, []);

  const toggleMute = useCallback(() => {
    const room = roomRef.current;
    const sessionId = nativeSessionIdRef.current;
    if (!room || !sessionId) return;
    const next = !muted;
    void room.localParticipant.setMicrophoneEnabled(!next);
    void nativeSetMuted(sessionId, next);
    setMuted(next);
  }, [muted]);

  return { status, staffName, muted, durationSec, hangup, dismiss, toggleMute };
}
