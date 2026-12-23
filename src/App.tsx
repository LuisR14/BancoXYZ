import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from '@/features/auth/context/AuthContext';
import { PreferencesProvider } from '@/features/profile/context/PreferencesContext';
import { RootNavigator } from '@/navigation/RootNavigator';
import { ApiError } from '@/services/api/ApiError';

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Only connection problems are worth retrying.
        retry: (failures, error) =>
          error instanceof ApiError && error.kind === 'network' && failures < 2,
      },
    },
  });
}

export function App() {
  const [queryClient] = useState(createQueryClient);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <PreferencesProvider>
            <RootNavigator />
            <StatusBar style="dark" />
          </PreferencesProvider>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
