import { AxiosError, type AxiosAdapter, type AxiosResponse } from 'axios';

import type { ChangePasswordRequest, LoginRequest } from '@/features/auth/types';
import type { TransferRequest } from '@/features/transfers/types';
import { isFutureDate, toIsoDate } from '@/shared/utils/date';
import { isStrongPassword } from '@/shared/utils/password';

import { database, MOCK_TOKEN, recordTransfer } from './mockDatabase';

type MockResult = { status: number; data: unknown };
type MockHandler = (body: unknown) => MockResult;

const LATENCY_MS = process.env.NODE_ENV === 'test' ? 0 : 600;
const PUBLIC_ROUTE = 'POST /login';
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DOCUMENT = /^\d{1,20}$/;

function login(body: unknown): MockResult {
  const { email, password } = body as LoginRequest;
  const isValid =
    email.trim().toLowerCase() === database.user.email && password === database.password;
  return isValid
    ? { status: 200, data: { token: MOCK_TOKEN, user: database.user } }
    : { status: 401, data: null };
}

function changePassword(body: unknown): MockResult {
  const { currentPassword, newPassword } = body as ChangePasswordRequest;
  const isValid =
    currentPassword === database.password &&
    newPassword !== currentPassword &&
    isStrongPassword(newPassword);
  if (!isValid) return { status: 400, data: null };

  database.password = newPassword;
  return { status: 200, data: null };
}

function transfer(body: unknown): MockResult {
  const { value, currency, payeerDocument, transferDate } = body as TransferRequest;
  const isScheduled = isFutureDate(transferDate);
  const isValid =
    Number.isFinite(value) &&
    value > 0 &&
    currency === database.balance.currency &&
    DOCUMENT.test(payeerDocument) &&
    ISO_DATE.test(transferDate) &&
    transferDate >= toIsoDate(new Date()) &&
    (isScheduled || value <= database.balance.accountBalance);
  if (!isValid) return { status: 400, data: { status: 'error' } };

  recordTransfer({ value, currency, date: transferDate, document: payeerDocument }, !isScheduled);
  return { status: 200, data: { status: 'success' } };
}

const routes: Record<string, MockHandler> = {
  [PUBLIC_ROUTE]: login,
  'POST /change-password': changePassword,
  'GET /balance': () => ({ status: 200, data: { ...database.balance } }),
  'POST /transfer': transfer,
  'GET /transferlist': () => ({ status: 200, data: [...database.transfers] }),
};

/**
 * Replaces only the network layer of axios, so interceptors, headers and error
 * handling run exactly as they would against the real API.
 */
export const mockAdapter: AxiosAdapter = async (config) => {
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));

  const route = `${config.method?.toUpperCase()} ${config.url}`;
  const handler = routes[route];
  const isAuthorized =
    route === PUBLIC_ROUTE || config.headers.get('Authorization') === `Bearer ${MOCK_TOKEN}`;

  let result: MockResult;
  if (!handler) result = { status: 404, data: null };
  else if (!isAuthorized) result = { status: 401, data: null };
  else result = handler(config.data ? JSON.parse(config.data) : undefined);

  const response: AxiosResponse = { ...result, statusText: '', headers: {}, config };
  if (result.status >= 200 && result.status < 300) return response;

  throw new AxiosError(
    `Request failed with status code ${result.status}`,
    result.status < 500 ? AxiosError.ERR_BAD_REQUEST : AxiosError.ERR_BAD_RESPONSE,
    config,
    null,
    response,
  );
};
