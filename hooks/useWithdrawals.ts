'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import {
  CreateWithdrawalInput,
  Withdrawal,
  WithdrawalsListResult,
} from '@/types/withdrawal';

function normalizeWithdrawal(raw: Record<string, unknown>): Withdrawal {
  const bank = raw.bankAccount;
  return {
    _id: String(raw._id ?? raw.id ?? ''),
    amount: Number(raw.amount ?? 0),
    status: String(raw.status ?? 'pending'),
    requestedAt: String(raw.requestedAt ?? raw.createdAt ?? new Date().toISOString()),
    processedAt: raw.processedAt ? String(raw.processedAt) : undefined,
    bankAccount:
      bank && typeof bank === 'object'
        ? (bank as Withdrawal['bankAccount'])
        : undefined,
  };
}

export const useWithdrawals = () => {
  const queryClient = useQueryClient();

  const useMyWithdrawals = () =>
    useQuery<WithdrawalsListResult>({
      queryKey: ['withdrawals'],
      queryFn: async () => {
        const { data } = await api.get('/withdrawals', {
          params: { page: 1, limit: 10 },
        });
        const list = data.data;
        const items = Array.isArray(list)
          ? list.map((item: Record<string, unknown>) => normalizeWithdrawal(item))
          : [];
        const payoutMode =
          String(data.payoutMode ?? '').trim().toLowerCase() === 'auto'
            ? 'auto'
            : 'manual';
        return {
          items,
          availableBalance: Number(data.availableBalance ?? 0),
          payoutMode,
        } satisfies WithdrawalsListResult;
      },
    });

  const createWithdrawal = useMutation({
    mutationFn: async (payload: CreateWithdrawalInput) => {
      const { data } = await api.post('/withdrawals', payload);
      return normalizeWithdrawal(data.data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['withdrawals'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-summary'] });
      queryClient.invalidateQueries({ queryKey: ['my-transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transaction-stats'] });
    },
  });

  return {
    useMyWithdrawals,
    createWithdrawal,
  };
};
