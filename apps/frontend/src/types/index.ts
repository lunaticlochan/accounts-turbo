export interface TabPanelProps {
  children?: React.ReactNode;
  value: number;
  index: number;
}

export interface FormData {
  amount: string;
  category: string;
  description: string;
  date: string;
}

export interface ChitFund {
  id: number;
  name: string;
  totalAmount: number;
  duration: number; // in months
  commissionPercentage: number; // Commission percentage (e.g., 5.00 for 5%)
  startDate: string;
  status: 'active' | 'completed' | 'pending';
  createdAt: Date;
  updatedAt: Date;
}

export interface ChitFundMember {
  id: number;
  chitFundId: number;
  name: string;
  phoneNumber: string;
  joinDate: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChitFundTransaction {
  id: number;
  chitFundId: number;
  memberId: number;
  amount: number;
  transactionDate: string;
  month: number; // which month of the chit fund
  description: string;
  type: 'contribution' | 'withdrawal' | 'penalty' | 'bonus';
  createdAt: Date;
  updatedAt: Date;
}

export interface ChitFundMonthlySession {
  id: number;
  chitFundId: number;
  month: number;
  transactionDate: string;
  bidAmount: number;
  bidWinnerId: number;
  status: 'pending' | 'finalized' | 'cancelled';
  memberPayments: { memberId: number; paid: boolean; amount: number }[];
  createdAt: Date;
  updatedAt: Date;
}
