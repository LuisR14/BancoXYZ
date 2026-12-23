import { changePassword, login } from '@/features/auth/api/authApi';
import { getBalance } from '@/features/account/api/accountApi';
import { createTransfer, getTransfers } from '@/features/transfers/api/transfersApi';
import { toIsoDate } from '@/shared/utils/date';

import { apiClient, setAccessToken, setSessionExpiredHandler } from './client';
import { DEMO_CREDENTIALS, resetDatabase } from './mock/mockDatabase';

const onSessionExpired = jest.fn();

function dateFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

function transferRequest(overrides = {}) {
  return {
    value: 100.1,
    currency: 'BRL',
    payeerDocument: '11122233344',
    transferDate: dateFromToday(0),
    ...overrides,
  };
}

beforeEach(() => {
  resetDatabase();
  setAccessToken(null);
  setSessionExpiredHandler(onSessionExpired);
});

describe('authentication', () => {
  it('returns a session that authorizes later requests', async () => {
    const session = await login(DEMO_CREDENTIALS);
    setAccessToken(session.token);

    await expect(getBalance()).resolves.toEqual({ currency: 'BRL', accountBalance: 5000 });
  });

  it('rejects wrong credentials without expiring the session', async () => {
    await expect(login({ ...DEMO_CREDENTIALS, password: 'wrong' })).rejects.toMatchObject({
      kind: 'unauthorized',
    });
    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it('expires the session when the token is rejected', async () => {
    setAccessToken('invalid');

    await expect(getBalance()).rejects.toMatchObject({ kind: 'unauthorized' });
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
  });
});

describe('password change', () => {
  beforeEach(async () => setAccessToken((await login(DEMO_CREDENTIALS)).token));

  it('replaces the password used to sign in', async () => {
    const newPassword = 'Nueva5678';
    await changePassword({ currentPassword: DEMO_CREDENTIALS.password, newPassword });

    await expect(login(DEMO_CREDENTIALS)).rejects.toMatchObject({ kind: 'unauthorized' });
    await expect(login({ ...DEMO_CREDENTIALS, password: newPassword })).resolves.toBeTruthy();
  });

  it('keeps the session when the current password is wrong', async () => {
    const request = { currentPassword: 'wrong', newPassword: 'Nueva5678' };

    await expect(changePassword(request)).rejects.toMatchObject({ kind: 'invalid-request' });
    expect(onSessionExpired).not.toHaveBeenCalled();
  });
});

describe('transfers', () => {
  beforeEach(async () => setAccessToken((await login(DEMO_CREDENTIALS)).token));

  it('debits the balance and lists a transfer made today', async () => {
    await createTransfer(transferRequest());

    expect((await getBalance()).accountBalance).toBe(4899.9);
    expect((await getTransfers())[0]).toMatchObject({ value: 100.1, payeer: { name: 'Ana Souza' } });
  });

  it('lists a scheduled transfer without debiting the balance', async () => {
    const transferDate = dateFromToday(3);
    await createTransfer(transferRequest({ transferDate }));

    expect((await getBalance()).accountBalance).toBe(5000);
    expect((await getTransfers())[0]?.date).toBe(transferDate);
  });

  it('treats a 200 response with an error status as a failure', async () => {
    jest.spyOn(apiClient, 'post').mockResolvedValueOnce({ data: { status: 'error' } });

    await expect(createTransfer(transferRequest())).rejects.toMatchObject({
      kind: 'invalid-request',
    });
  });

  it.each([
    ['a value above the balance', { value: 5000.01 }],
    ['a value of zero', { value: 0 }],
    ['a past date', { transferDate: dateFromToday(-1) }],
    ['a missing payee', { payeerDocument: '' }],
    ['a payee with SQL', { payeerDocument: "1' OR '1'='1" }],
  ])('rejects %s', async (_case, overrides) => {
    await expect(createTransfer(transferRequest(overrides))).rejects.toMatchObject({
      kind: 'invalid-request',
    });
    expect(await getTransfers()).toHaveLength(3);
  });
});
