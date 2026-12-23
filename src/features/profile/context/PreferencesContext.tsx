import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import {
  DEFAULT_PREFERENCES,
  preferencesStorage,
  type Preferences,
} from '@/services/storage/preferencesStorage';

type PreferencesContextValue = {
  isLoading: boolean;
  preferences: Preferences;
  /** Rejects, without applying the changes, when they cannot be saved. */
  updatePreferences: (changes: Partial<Preferences>) => Promise<void>;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

/** Preferences belong to the phone, so they survive signing out. */
export function PreferencesProvider({ children }: PropsWithChildren) {
  const [isLoading, setIsLoading] = useState(true);
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);

  useEffect(() => {
    preferencesStorage
      .load()
      .then(setPreferences)
      .catch(() => undefined)
      .finally(() => setIsLoading(false));
  }, []);

  const updatePreferences = useCallback(
    async (changes: Partial<Preferences>) => {
      const updated = { ...preferences, ...changes };
      await preferencesStorage.save(updated);
      setPreferences(updated);
    },
    [preferences],
  );

  const value = useMemo(
    () => ({ isLoading, preferences, updatePreferences }),
    [isLoading, preferences, updatePreferences],
  );

  return <PreferencesContext value={value}>{children}</PreferencesContext>;
}

export function usePreferences(): PreferencesContextValue {
  const context = use(PreferencesContext);
  if (!context) throw new Error('usePreferences must be used within PreferencesProvider');
  return context;
}
