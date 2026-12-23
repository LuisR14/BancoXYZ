import Ionicons from '@expo/vector-icons/Ionicons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { ComponentProps } from 'react';

import { HomeScreen } from '@/features/account/screens/HomeScreen';
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';
import { NewTransferScreen } from '@/features/transfers/screens/NewTransferScreen';
import { TransferListScreen } from '@/features/transfers/screens/TransferListScreen';
import { colors } from '@/theme';

import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function tabIcon(name: ComponentProps<typeof Ionicons>['name']) {
  return ({ color, size }: { color: string; size: number }) => (
    <Ionicons name={name} color={color} size={size} />
  );
}

export function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Inicio', tabBarIcon: tabIcon('home-outline') }}
      />
      <Tab.Screen
        name="NewTransfer"
        component={NewTransferScreen}
        options={{ title: 'Transferir', tabBarIcon: tabIcon('swap-horizontal-outline') }}
      />
      <Tab.Screen
        name="TransferList"
        component={TransferListScreen}
        options={{ title: 'Movimientos', tabBarIcon: tabIcon('list-outline') }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Perfil', tabBarIcon: tabIcon('person-outline') }}
      />
    </Tab.Navigator>
  );
}
