import { NavigationContainer } from '@react-navigation/native';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppLock } from '@/features/auth/components/AppLock';
import { useAuth } from '@/features/auth/context/AuthContext';
import { usePreferences } from '@/features/profile/context/PreferencesContext';
import { colors } from '@/theme';

import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';

/** Private screens are only mounted while there is a session. */
export function RootNavigator() {
  const { isRestoring, isRestoredSession, user } = useAuth();
  const { isLoading, preferences } = usePreferences();

  if (isRestoring || isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!user) {
    return (
      <NavigationContainer>
        <AuthNavigator />
      </NavigationContainer>
    );
  }

  return (
    <AppLock isEnabled={preferences.isAppLockEnabled} isInitiallyLocked={isRestoredSession}>
      <NavigationContainer>
        <MainNavigator />
      </NavigationContainer>
    </AppLock>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
