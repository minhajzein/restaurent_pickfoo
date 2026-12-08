export interface Withdrawal {
  _id: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected' | 'paid' | string;
  requestedAt: string;
  processedAt?: string;
  bankAccount?: {
    accountHolderName?: string;
    bankName?: string;
    accountNumber?: string;
  };
}

export interface WithdrawalsListResult {
  items: Withdrawal[];
  availableBalance: number;
  payoutMode: 'auto' | 'manual';
}

export interface CreateWithdrawalInput {
  bankAccountId: string;
  amount: number;
}
