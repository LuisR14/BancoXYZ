import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { balanceQueryKey } from '@/features/account/hooks/useBalance';

import { createTransfer, getTransfers } from '../api/transfersApi';

const transfersQueryKey = ['transfers'] as const;

export function useTransfers() {
  return useQuery({ queryKey: transfersQueryKey, queryFn: getTransfers });
}

export function useCreateTransfer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTransfer,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: balanceQueryKey }),
        queryClient.invalidateQueries({ queryKey: transfersQueryKey }),
      ]),
  });
}
