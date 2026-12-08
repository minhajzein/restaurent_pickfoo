'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDownToLine,
  Building2,
  CheckCircle2,
  Clock,
  IndianRupee,
  Loader2,
  XCircle,
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useWithdrawals } from '@/hooks/useWithdrawals';
import { useBankAccounts } from '@/hooks/useBankAccounts';

function maskAccount(accountNumber?: string) {
  if (!accountNumber) return '—';
  const cleaned = accountNumber.replace(/\s/g, '');
  if (cleaned.length <= 4) return cleaned;
  return `****${cleaned.slice(-4)}`;
}

function statusStyle(status: string) {
  switch (status) {
    case 'paid':
    case 'approved':
      return 'bg-green-500/10 text-green-400 border-green-500/20';
    case 'pending':
      return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
    case 'rejected':
      return 'bg-red-500/10 text-red-400 border-red-500/20';
    default:
      return 'bg-white/5 text-white/50 border-white/10';
  }
}

export default function WithdrawalsPage() {
  const { useMyWithdrawals, createWithdrawal } = useWithdrawals();
  const { useMyBankAccounts } = useBankAccounts();
  const { data: withdrawalsData, isLoading } = useMyWithdrawals();
  const { data: accounts } = useMyBankAccounts();

  const [bankAccountId, setBankAccountId] = useState('');
  const [amount, setAmount] = useState('');

  const availableBalance = withdrawalsData?.availableBalance ?? 0;
  const payoutMode = withdrawalsData?.payoutMode ?? 'manual';
  const items = withdrawalsData?.items ?? [];

  const selectedAccountId = useMemo(() => {
    if (bankAccountId) return bankAccountId;
    const primary = accounts?.find((a) => a.isPrimary);
    return primary?._id || accounts?.[0]?._id || '';
  }, [bankAccountId, accounts]);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(amount);
    if (!selectedAccountId) {
      toast.error('Add a bank account first');
      return;
    }
    if (!Number.isFinite(value) || value <= 0) {
      toast.error('Enter a valid amount');
      return;
    }
    if (value > availableBalance) {
      toast.error('Amount exceeds available balance');
      return;
    }

    try {
      await createWithdrawal.mutateAsync({
        bankAccountId: selectedAccountId,
        amount: value,
      });
      toast.success('Withdrawal requested');
      setAmount('');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to request withdrawal';
      toast.error(message);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Withdrawals</h2>
          <p className="text-white/60 text-sm sm:text-base">
            Request payouts to your linked bank accounts.
          </p>
        </div>
        <Link
          href="/bank-accounts"
          className="bg-white/5 border border-white/10 px-6 py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-all"
        >
          <Building2 size={18} />
          Manage Banks
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-[#98E32F] p-6 sm:p-8 rounded-3xl sm:rounded-[2.5rem] text-[#013644]">
          <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest mb-1 opacity-60">
            Available Balance
          </p>
          <div className="text-3xl sm:text-4xl font-black mb-3">
            {isLoading ? '—' : `₹${availableBalance.toLocaleString()}`}
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">
            Payout mode: {payoutMode}
          </p>
        </div>

        <form
          onSubmit={handleWithdraw}
          className="lg:col-span-2 bg-white/5 border border-white/10 p-6 sm:p-8 rounded-3xl sm:rounded-[2.5rem] space-y-4"
        >
          <h3 className="font-bold flex items-center gap-2">
            <ArrowDownToLine size={18} className="text-[#98E32F]" />
            Request withdrawal
          </h3>

          {!accounts?.length ? (
            <p className="text-sm text-white/50">
              No bank accounts found.{' '}
              <Link href="/bank-accounts" className="text-[#98E32F] font-bold underline">
                Add one
              </Link>{' '}
              to continue.
            </p>
          ) : (
            <>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-2 block">
                  Bank account
                </label>
                <select
                  value={selectedAccountId}
                  onChange={(e) => setBankAccountId(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 outline-none focus:border-[#98E32F]/50 text-sm"
                >
                  {accounts.map((account) => (
                    <option key={account._id} value={account._id} className="bg-[#002833]">
                      {account.accountHolderName} · {account.bankName} ·{' '}
                      {maskAccount(account.accountNumber)}
                      {account.isPrimary ? ' (Primary)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-2 block">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 outline-none focus:border-[#98E32F]/50 text-sm"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={createWithdrawal.isPending || availableBalance <= 0}
                className="bg-[#98E32F] text-[#013644] px-6 py-3 rounded-2xl text-sm font-black flex items-center justify-center gap-2 hover:brightness-110 transition-all disabled:opacity-50"
              >
                {createWithdrawal.isPending ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <IndianRupee size={18} />
                )}
                Withdraw
              </button>
            </>
          )}
        </form>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden">
        <div className="p-6 border-b border-white/5">
          <h3 className="font-bold">Withdrawal history</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/2 border-b border-white/5 text-[10px] font-black uppercase tracking-widest text-white/30">
                <th className="px-8 py-5">Date</th>
                <th className="px-8 py-5">Bank</th>
                <th className="px-8 py-5">Amount</th>
                <th className="px-8 py-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.03]">
              {isLoading ? (
                [1, 2, 3].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={4} className="px-8 py-6">
                      <div className="h-4 bg-white/5 rounded-lg w-full" />
                    </td>
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-8 py-16 text-center text-white/40 text-sm">
                    No withdrawal requests yet.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="hover:bg-white/[0.02]">
                    <td className="px-8 py-6">
                      <p className="text-sm font-bold">
                        {format(new Date(item.requestedAt), 'MMM dd, yyyy')}
                      </p>
                      <p className="text-[10px] text-white/30 uppercase">
                        {format(new Date(item.requestedAt), 'hh:mm a')}
                      </p>
                    </td>
                    <td className="px-8 py-6 text-sm text-white/70">
                      {item.bankAccount
                        ? `${item.bankAccount.accountHolderName || ''} · ${item.bankAccount.bankName || ''} · ${maskAccount(item.bankAccount.accountNumber)}`
                        : '—'}
                    </td>
                    <td className="px-8 py-6 text-lg font-black text-[#98E32F]">
                      ₹{item.amount.toLocaleString()}
                    </td>
                    <td className="px-8 py-6">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${statusStyle(item.status)}`}
                      >
                        {item.status === 'pending' ? (
                          <Clock size={12} />
                        ) : item.status === 'rejected' ? (
                          <XCircle size={12} />
                        ) : (
                          <CheckCircle2 size={12} />
                        )}
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
