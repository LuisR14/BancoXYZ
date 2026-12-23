import { apiClient } from '@/services/api/client';

import type { ChangePasswordRequest, LoginRequest, Session } from '../types';

export async function login(credentials: LoginRequest): Promise<Session> {
  const { data } = await apiClient.post<Session>('/login', credentials);
  return data;
}

/** Not part of the documented API. A wrong current password returns 400, since 401 ends the session. */
export async function changePassword(request: ChangePasswordRequest): Promise<void> {
  await apiClient.post('/change-password', request);
}
