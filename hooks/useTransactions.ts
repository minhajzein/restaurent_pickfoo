'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';
import { Transaction, TransactionStats, WalletSummary } from '@/types/transaction';

export const useTransactions = () => {
  const useMyTransactions = () => useQuery<Transaction[]>({
    queryKey: ['my-transactions'],
    queryFn: async () => {
      const { data } = await api.get('/transactions', {
        params: { page: 1, limit: 10 },
      });
      return data.data;
    },
  });

  const useTransactionStats = () => useQuery<TransactionStats>({
    queryKey: ['transaction-stats'],
    queryFn: async () => {
      const { data } = await api.get('/transactions/stats');
      return data.data;
    },
  });

  const useWalletSummary = () =>
    useQuery<WalletSummary>({
      queryKey: ['wallet-summary'],
      queryFn: async () => {
        const { data } = await api.get('/transactions/wallet-summary');
        const raw = data.data ?? {};
        return {
          totalCredit: Number(raw.totalCredit ?? 0),
          totalDebit: Number(raw.totalDebit ?? 0),
          balance: Number(raw.balance ?? 0),
          amountOwed: Number(raw.amountOwed ?? 0),
        };
      },
    });

  return {
    useMyTransactions,
    useTransactionStats,
    useWalletSummary,
  };
};
