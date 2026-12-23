import * as SecureStore from 'expo-secure-store';

export type Preferences = {
  isAppLockEnabled: boolean;
  isBalanceHidden: boolean;
};

export const DEFAULT_PREFERENCES: Preferences = {
  isAppLockEnabled: false,
  isBalanceHidden: false,
};

const PREFERENCES_KEY = 'bancoxyz.preferences';

/** Kept in the secure store because they include a security setting. */
export const preferencesStorage = {
  async load(): Promise<Preferences> {
    const stored = await SecureStore.getItemAsync(PREFERENCES_KEY);
    return { ...DEFAULT_PREFERENCES, ...(stored && (JSON.parse(stored) as Partial<Preferences>)) };
  },
  save(preferences: Preferences): Promise<void> {
    return SecureStore.setItemAsync(PREFERENCES_KEY, JSON.stringify(preferences));
  },
};
