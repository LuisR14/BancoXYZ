import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { Transfer } from '@/features/transfers/types';

export type AuthStackParamList = { Login: undefined };

export type MainTabParamList = {
  Home: undefined;
  NewTransfer: undefined;
  TransferList: undefined;
  Profile: undefined;
};

export type MainStackParamList = {
  Tabs: NavigatorScreenParams<MainTabParamList> | undefined;
  /** The API does not identify transfers, so the screen receives the whole object. */
  TransferDetail: { transfer: Transfer };
  ChangePassword: undefined;
};

export type MainStackScreenProps<Name extends keyof MainStackParamList> = NativeStackScreenProps<
  MainStackParamList,
  Name
>;

/** Tab screens can also open the screens of the stack that contains them. */
export type MainTabScreenProps<Name extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, Name>,
  NativeStackScreenProps<MainStackParamList>
>;
