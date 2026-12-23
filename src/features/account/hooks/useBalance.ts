import { useQuery } from '@tanstack/react-query';

import { getBalance } from '../api/accountApi';

export const balanceQueryKey = ['balance'] as const;

export function useBalance() {
  return useQuery({ queryKey: balanceQueryKey, queryFn: getBalance });
}
