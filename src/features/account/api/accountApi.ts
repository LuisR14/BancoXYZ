import { apiClient } from '@/services/api/client';

import type { Balance } from '../types';

export async function getBalance(): Promise<Balance> {
  const { data } = await apiClient.get<Balance>('/balance');
  return data;
}
