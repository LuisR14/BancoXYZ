import { useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { AppState } from 'react-native';

import { LockScreen } from '../screens/LockScreen';

const BACKGROUND_LIMIT_MS = 60_000;

type AppLockProps = PropsWithChildren<{
  isEnabled: boolean;
  /** Whether to ask right away, e.g. not when the user has just typed the password. */
  isInitiallyLocked: boolean;
}>;

/** Hides the private screens until the owner of the phone is verified. */
export function AppLock({ isEnabled, isInitiallyLocked, children }: AppLockProps) {
  const [isLocked, setIsLocked] = useState(isEnabled && isInitiallyLocked);
  const backgroundedAt = useRef<number | null>(null);

  useEffect(() => {
    if (!isEnabled) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        backgroundedAt.current = Date.now();
      } else if (state === 'active' && backgroundedAt.current !== null) {
        if (Date.now() - backgroundedAt.current >= BACKGROUND_LIMIT_MS) setIsLocked(true);
        backgroundedAt.current = null;
      }
    });
    return () => subscription.remove();
  }, [isEnabled]);

  // Unmounting, rather than covering, also removes open modals and what screen readers can reach.
  return isLocked ? <LockScreen onUnlock={() => setIsLocked(false)} /> : children;
}
