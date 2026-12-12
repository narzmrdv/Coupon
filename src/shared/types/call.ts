// Voice call feature — managers call the tourist (one-way: only support can
// start one). The ring itself travels over the existing chat socket, so it
// only reaches the tourist while the app is connected (open or recently
// backgrounded) — not from a fully killed app. expo-callkit-telecom still
// gives the native CallKit/Core-Telecom answer/decline screen once the
// event arrives (see useCall's reportIncomingCall call); only the delivery
// is the simple socket push, not a VoIP push. Audio is LiveKit.

export type CallStatus = 'idle' | 'connecting' | 'connected' | 'ended' | 'error';

export interface IncomingCallEvent {
  callId: string;
  staffName: string;
}

export interface CallEndedEvent {
  callId: string;
  reason: 'hangup' | 'missed' | 'error';
}

export interface CallTokenResponse {
  token: string;
  wsUrl: string;
}
