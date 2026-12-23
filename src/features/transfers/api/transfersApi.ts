import { ApiError } from '@/services/api/ApiError';
import { apiClient } from '@/services/api/client';

import type { Transfer, TransferRequest, TransferResponse } from '../types';

export async function createTransfer(request: TransferRequest): Promise<void> {
  const { data } = await apiClient.post<TransferResponse>('/transfer', request);
  // The contract allows a 200 response that still reports a failed transfer.
  if (data.status !== 'success') throw new ApiError('invalid-request');
}

export async function getTransfers(): Promise<Transfer[]> {
  const { data } = await apiClient.get<Transfer[]>('/transferlist');
  return data;
}
