'use client';

import { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Star,
} from 'lucide-react';
import { toast } from 'sonner';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { BankAccount, BankAccountInput } from '@/types/bankAccount';

function maskAccount(accountNumber: string) {
  const cleaned = accountNumber.replace(/\s/g, '');
  if (cleaned.length <= 4) return cleaned;
  return `****${cleaned.slice(-4)}`;
}

const emptyForm: BankAccountInput = {
  accountHolderName: '',
  bankName: '',
  accountNumber: '',
  ifscCode: '',
  upiId: '',
  isPrimary: false,
};

export default function BankAccountsPage() {
  const {
    useMyBankAccounts,
    createBankAccount,
    updateBankAccount,
    deleteBankAccount,
  } = useBankAccounts();
  const { data: accounts, isLoading } = useMyBankAccounts();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<BankAccount | null>(null);
  const [form, setForm] = useState<BankAccountInput>(emptyForm);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const isSaving = createBankAccount.isPending || updateBankAccount.isPending;

  const title = useMemo(
    () => (editing ? 'Edit bank account' : 'Add bank account'),
    [editing],
  );

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, isPrimary: !(accounts && accounts.length > 0) });
    setIsModalOpen(true);
  };

  const openEdit = (account: BankAccount) => {
    setEditing(account);
    setForm({
      accountHolderName: account.accountHolderName,
      bankName: account.bankName,
      accountNumber: account.accountNumber,
      ifscCode: account.ifscCode,
      upiId: account.upiId ?? '',
      isPrimary: account.isPrimary,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.accountHolderName.trim() ||
      !form.bankName.trim() ||
      !form.accountNumber.trim() ||
      !form.ifscCode.trim()
    ) {
      toast.error('Please fill all required bank details');
      return;
    }

    try {
      const payload: BankAccountInput = {
        accountHolderName: form.accountHolderName.trim(),
        bankName: form.bankName.trim(),
        accountNumber: form.accountNumber.trim(),
        ifscCode: form.ifscCode.trim().toUpperCase(),
        upiId: form.upiId?.trim() || undefined,
        isPrimary: Boolean(form.isPrimary),
      };

      if (editing) {
        await updateBankAccount.mutateAsync({ id: editing._id, ...payload });
        toast.success('Bank account updated');
      } else {
        await createBankAccount.mutateAsync(payload);
        toast.success('Bank account added');
      }
      closeModal();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to save bank account';
      toast.error(message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this bank account?')) return;
    setDeletingId(id);
    try {
      await deleteBankAccount.mutateAsync(id);
      toast.success('Bank account deleted');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to delete bank account';
      toast.error(message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Bank Accounts</h2>
          <p className="text-white/60 text-sm sm:text-base">
            Manage payout destinations for withdrawals.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="bg-[#98E32F] text-[#013644] px-6 py-3 rounded-2xl text-sm font-black flex items-center justify-center gap-2 hover:brightness-110 transition-all"
        >
          <Plus size={18} />
          Add Account
        </button>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden">
        {isLoading ? (
          <div className="p-16 flex justify-center">
            <Loader2 className="animate-spin text-[#98E32F]" size={28} />
          </div>
        ) : !accounts?.length ? (
          <div className="p-16 text-center space-y-4">
            <div className="w-16 h-16 mx-auto bg-white/5 rounded-full flex items-center justify-center text-white/20">
              <Building2 size={28} />
            </div>
            <h4 className="text-xl font-bold">No bank accounts yet</h4>
            <p className="text-white/40 text-sm max-w-sm mx-auto">
              Add a bank account to withdraw your earnings.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.03]">
            {accounts.map((account) => (
              <div
                key={account._id}
                className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#98E32F]/10 text-[#98E32F] flex items-center justify-center shrink-0">
                    <CreditCard size={22} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-lg">{account.accountHolderName}</h3>
                      {account.isPrimary && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest bg-[#98E32F]/15 text-[#98E32F] px-2.5 py-1 rounded-full">
                          <Star size={10} />
                          Primary
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-white/60 mt-1">{account.bankName}</p>
                    <p className="text-sm font-mono text-white/80 mt-1">
                      {maskAccount(account.accountNumber)} · {account.ifscCode}
                    </p>
                    {account.upiId && (
                      <p className="text-xs text-white/40 mt-1">UPI: {account.upiId}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEdit(account)}
                    className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm font-bold hover:bg-white/10 transition-all flex items-center gap-2"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(account._id)}
                    disabled={deletingId === account._id}
                    className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-bold hover:bg-red-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {deletingId === account._id ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Trash2 size={14} />
                    )}
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#002833] border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">{title}</h3>
              <button
                onClick={closeModal}
                className="text-white/40 hover:text-white text-sm font-bold"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {(
                [
                  ['accountHolderName', 'Account holder name'],
                  ['bankName', 'Bank name'],
                  ['accountNumber', 'Account number'],
                  ['ifscCode', 'IFSC code'],
                  ['upiId', 'UPI ID (optional)'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-2 block">
                    {label}
                  </label>
                  <input
                    value={String(form[key] ?? '')}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        [key]:
                          key === 'ifscCode'
                            ? e.target.value.toUpperCase()
                            : e.target.value,
                      }))
                    }
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 outline-none focus:border-[#98E32F]/50 text-sm"
                    required={key !== 'upiId'}
                  />
                </div>
              ))}

              <label className="flex items-center gap-3 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.isPrimary)}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, isPrimary: e.target.checked }))
                  }
                  className="accent-[#98E32F] w-4 h-4"
                />
                Set as primary payout account
              </label>

              <button
                type="submit"
                disabled={isSaving}
                className="w-full bg-[#98E32F] text-[#013644] py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isSaving ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={18} />
                )}
                {editing ? 'Save changes' : 'Add account'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
