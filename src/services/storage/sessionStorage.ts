import * as SecureStore from 'expo-secure-store';

import type { Session } from '@/features/auth/types';

const SESSION_KEY = 'bancoxyz.session';

/** Keychain (iOS) / Keystore (Android): encrypted at rest and never migrated to another device. */
const options: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

export const sessionStorage = {
  async load(): Promise<Session | null> {
    const stored = await SecureStore.getItemAsync(SESSION_KEY, options);
    return stored ? (JSON.parse(stored) as Session) : null;
  },
  save(session: Session): Promise<void> {
    return SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session), options);
  },
  clear(): Promise<void> {
    return SecureStore.deleteItemAsync(SESSION_KEY, options);
  },
};
