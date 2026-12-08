export interface BankAccount {
  _id: string;
  accountHolderName: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  isPrimary: boolean;
  upiId?: string;
}

export interface BankAccountInput {
  accountHolderName: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  upiId?: string;
  isPrimary?: boolean;
}
