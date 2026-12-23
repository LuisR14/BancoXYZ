import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { setAccessToken, setSessionExpiredHandler } from '@/services/api/client';
import { sessionStorage } from '@/services/storage/sessionStorage';

import { login } from '../api/authApi';
import type { LoginRequest, Session, User } from '../types';

type AuthContextValue = {
  isRestoring: boolean;
  /** Whether the session comes from a previous launch instead of a login. */
  isRestoredSession: boolean;
  user: User | null;
  signIn: (credentials: LoginRequest) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const [isRestoring, setIsRestoring] = useState(true);
  const [isRestoredSession, setIsRestoredSession] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const activate = useCallback((session: Session) => {
    setAccessToken(session.token);
    setUser(session.user);
  }, []);

  const signIn = useCallback(
    async (credentials: LoginRequest) => {
      const session = await login(credentials);
      await sessionStorage.save(session);
      setIsRestoredSession(false);
      activate(session);
    },
    [activate],
  );

  const signOut = useCallback(async () => {
    setAccessToken(null);
    setUser(null);
    queryClient.clear();
    await sessionStorage.clear();
  }, [queryClient]);

  useEffect(() => {
    sessionStorage
      .load()
      .then((session) => {
        if (!session) return;
        setIsRestoredSession(true);
        activate(session);
      })
      // An unreadable session is treated as signed out.
      .catch(() => undefined)
      .finally(() => setIsRestoring(false));
  }, [activate]);

  useEffect(() => {
    setSessionExpiredHandler(() => void signOut());
    return () => setSessionExpiredHandler(null);
  }, [signOut]);

  const value = useMemo(
    () => ({ isRestoring, isRestoredSession, user, signIn, signOut }),
    [isRestoring, isRestoredSession, user, signIn, signOut],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const context = use(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
