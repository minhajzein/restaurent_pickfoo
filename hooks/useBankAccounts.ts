'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import { BankAccount, BankAccountInput } from '@/types/bankAccount';

function normalizeAccount(raw: Record<string, unknown>): BankAccount {
  return {
    _id: String(raw._id ?? raw.id ?? ''),
    accountHolderName: String(raw.accountHolderName ?? ''),
    bankName: String(raw.bankName ?? ''),
    accountNumber: String(raw.accountNumber ?? ''),
    ifscCode: String(raw.ifscCode ?? ''),
    isPrimary: Boolean(raw.isPrimary),
    upiId: raw.upiId ? String(raw.upiId) : undefined,
  };
}

export const useBankAccounts = () => {
  const queryClient = useQueryClient();

  const useMyBankAccounts = () =>
    useQuery<BankAccount[]>({
      queryKey: ['bank-accounts'],
      queryFn: async () => {
        const { data } = await api.get('/bank-accounts');
        const list = data.data;
        if (!Array.isArray(list)) return [];
        return list.map((item: Record<string, unknown>) => normalizeAccount(item));
      },
    });

  const createBankAccount = useMutation({
    mutationFn: async (payload: BankAccountInput) => {
      const { data } = await api.post('/bank-accounts', payload);
      return normalizeAccount(data.data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bank-accounts'] });
    },
  });

  const updateBankAccount = useMutation({
    mutationFn: async ({
      id,
      ...payload
    }: BankAccountInput & { id: string }) => {
      const { data } = await api.put(`/bank-accounts/${id}`, payload);
      return normalizeAccount(data.data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bank-accounts'] });
    },
  });

  const deleteBankAccount = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/bank-accounts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bank-accounts'] });
    },
  });

  return {
    useMyBankAccounts,
    createBankAccount,
    updateBankAccount,
    deleteBankAccount,
  };
};
