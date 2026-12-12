import { apiClient } from '@/shared/lib/api/apiClient';
import { API_CONFIG } from '@/shared/config/api';
import type { CallTokenResponse } from '@/shared/types/call';

class CallApi {
  /** Mints a LiveKit token for a call already reported by CallKit/Core-Telecom
   *  (identified by the backend's own id, carried as `serverCallId` on the
   *  VoIP push and echoed back in the answered session's `incomingCallEvent`). */
  async getToken(serverCallId: string): Promise<CallTokenResponse> {
    return apiClient.post<CallTokenResponse>(API_CONFIG.ENDPOINTS.CALLS.TOKEN, { serverCallId });
  }
}

export const callApi = new CallApi();
