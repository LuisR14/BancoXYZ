import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { balanceQueryKey } from '@/features/account/hooks/useBalance';

import { createTransfer, getTransfers } from '../api/transfersApi';
import type { Transfer } from '../types';

const transfersQueryKey = ['transfers'] as const;

function sortNewestFirst(transfers: Transfer[]): Transfer[] {
  return [...transfers].sort((a, b) => b.date.localeCompare(a.date));
}

export function useTransfers() {
  return useQuery({
    queryKey: transfersQueryKey,
    queryFn: getTransfers,
    select: sortNewestFirst,
  });
}

export function useCreateTransfer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTransfer,
    // Also after an error: a request that timed out may still have been processed.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: balanceQueryKey });
      void queryClient.invalidateQueries({ queryKey: transfersQueryKey });
    },
  });
}
