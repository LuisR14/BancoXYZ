import { apiClient } from '@/services/api/client';

import type { LoginRequest, Session } from '../types';

export async function login(credentials: LoginRequest): Promise<Session> {
  const { data } = await apiClient.post<Session>('/login', credentials);
  return data;
}
