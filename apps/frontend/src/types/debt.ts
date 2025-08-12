// API interfaces for debt management
export interface DebtRecord {
  id: number;
  personName: string;
  totalBorrowed: number;
  totalReturned: number;
  remaining: number;
  transactions: DebtTransaction[];
  createdAt: string;
  updatedAt: string;
}

export interface DebtTransaction {
  id: number;
  debtRecordId: number;
  type: 'borrowed' | 'returned';
  amount: number;
  description: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDebtRecordDto {
  personName: string;
}

export interface UpdateDebtRecordDto {
  personName?: string;
}

export interface CreateDebtTransactionDto {
  debtRecordId: number;
  type: 'borrowed' | 'returned';
  amount: number;
  description: string;
  date: string;
}

export interface UpdateDebtTransactionDto {
  debtRecordId?: number;
  type?: 'borrowed' | 'returned';
  amount?: number;
  description?: string;
  date?: string;
}

export interface DebtSummary {
  totalOutstandingDebt: number;
  totalBorrowed: number;
  totalReturned: number;
  activeDebts: number;
  totalPeople: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}
