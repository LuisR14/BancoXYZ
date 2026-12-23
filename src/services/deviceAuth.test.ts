import {
  authenticateAsync,
  getEnrolledLevelAsync,
  SecurityLevel,
} from 'expo-local-authentication';

import { deviceAuth } from './deviceAuth';

jest.mock('expo-local-authentication', () => ({
  authenticateAsync: jest.fn(),
  getEnrolledLevelAsync: jest.fn(),
  SecurityLevel: { NONE: 0, SECRET: 1, BIOMETRIC_WEAK: 2, BIOMETRIC_STRONG: 3 },
}));

it.each([
  ['no screen lock', SecurityLevel.NONE, false],
  ['a passcode', SecurityLevel.SECRET, true],
  ['biometrics', SecurityLevel.BIOMETRIC_STRONG, true],
])('checks the availability with %s', async (_case, level, expected) => {
  jest.mocked(getEnrolledLevelAsync).mockResolvedValue(level);

  expect(await deviceAuth.isAvailable()).toBe(expected);
});

it('reports whether the owner was verified and allows the passcode', async () => {
  jest.mocked(authenticateAsync).mockResolvedValueOnce({ success: true });
  expect(await deviceAuth.authenticate('Desbloquea')).toBe(true);

  jest
    .mocked(authenticateAsync)
    .mockResolvedValueOnce({ success: false, error: 'user_cancel' });
  expect(await deviceAuth.authenticate('Desbloquea')).toBe(false);

  const options = jest.mocked(authenticateAsync).mock.calls[0]?.[0];
  expect(options?.promptMessage).toBe('Desbloquea');
  // Expo Go on iOS cannot use Face ID, so the passcode must stay available.
  expect(options?.disableDeviceFallback).toBeFalsy();
});
