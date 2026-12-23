import axios, { isAxiosError } from 'axios';

import { env } from '@/config/env';

import { toApiError } from './ApiError';
import { mockAdapter } from './mock/mockAdapter';

let accessToken: string | null = null;
let onSessionExpired: (() => void) | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function setSessionExpiredHandler(handler: (() => void) | null): void {
  onSessionExpired = handler;
}

export const apiClient = axios.create({
  baseURL: env.apiUrl,
  timeout: 10_000,
  ...(env.useMockApi && { adapter: mockAdapter }),
});

apiClient.interceptors.request.use((config) => {
  if (accessToken) config.headers.set('Authorization', `Bearer ${accessToken}`);
  return config;
});

apiClient.interceptors.response.use(undefined, (error: unknown) => {
  const apiError = toApiError(error);

  // Ignore 401s from /login (no token) and late ones that belong to a previous session.
  const sentHeader = isAxiosError(error) ? error.config?.headers.get('Authorization') : undefined;
  if (apiError.kind === 'unauthorized' && accessToken && sentHeader === `Bearer ${accessToken}`) {
    onSessionExpired?.();
  }

  return Promise.reject(apiError);
});
