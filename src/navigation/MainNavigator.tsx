import {
  createNativeStackNavigator,
  type NativeStackNavigationOptions,
} from '@react-navigation/native-stack';

import { ChangePasswordScreen } from '@/features/profile/screens/ChangePasswordScreen';
import { TransferDetailScreen } from '@/features/transfers/screens/TransferDetailScreen';
import { colors } from '@/theme';

import { MainTabNavigator } from './MainTabNavigator';
import type { MainStackParamList } from './types';

const Stack = createNativeStackNavigator<MainStackParamList>();

const screenOptions: NativeStackNavigationOptions = {
  headerBackButtonDisplayMode: 'minimal',
  headerShadowVisible: false,
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.primary,
};

/** Screens above the tabs cover the tab bar and use the native header and back gesture. */
export function MainNavigator() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Tabs" component={MainTabNavigator} options={{ headerShown: false }} />
      <Stack.Screen
        name="TransferDetail"
        component={TransferDetailScreen}
        options={{ title: 'Detalle' }}
      />
      <Stack.Screen
        name="ChangePassword"
        component={ChangePasswordScreen}
        options={{ title: 'Cambiar contraseña' }}
      />
    </Stack.Navigator>
  );
}
