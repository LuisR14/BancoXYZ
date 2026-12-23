import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { TransferDetailScreen } from '@/features/transfers/screens/TransferDetailScreen';
import { colors } from '@/theme';

import { MainTabNavigator } from './MainTabNavigator';
import type { MainStackParamList } from './types';

const Stack = createNativeStackNavigator<MainStackParamList>();

/** Screens above the tabs cover the tab bar and use the native header and back gesture. */
export function MainNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Tabs" component={MainTabNavigator} options={{ headerShown: false }} />
      <Stack.Screen
        name="TransferDetail"
        component={TransferDetailScreen}
        options={{
          title: 'Detalle',
          headerBackButtonDisplayMode: 'minimal',
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.primary,
        }}
      />
    </Stack.Navigator>
  );
}
