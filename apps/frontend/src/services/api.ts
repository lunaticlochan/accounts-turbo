import type { ChitFund, ChitFundMember, ChitFundTransaction, ChitFundMonthlySession } from '../types';
import { API_BASE_URL, getApiHeaders } from '../config/api';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

// Create types for API operations (excluding auto-generated fields)
type CreateChitFundData = Omit<ChitFund, 'id' | 'createdAt' | 'updatedAt'>;
type CreateMemberData = Omit<ChitFundMember, 'id' | 'createdAt' | 'updatedAt'>;
type CreateTransactionData = Omit<ChitFundTransaction, 'id' | 'createdAt' | 'updatedAt'>;
type CreateMonthlySessionData = Omit<ChitFundMonthlySession, 'id' | 'createdAt' | 'updatedAt'>;

// Chit Fund API calls
export const chitFundApi = {
  // Get all chit funds
  async getAllChitFunds(): Promise<ChitFund[]> {
    const response = await fetch(`${API_BASE_URL}/chit-fund`, {
      headers: getApiHeaders(),
    });
    const result: ApiResponse<ChitFund[]> = await response.json();
    return result.success ? result.data || [] : [];
  },

  // Get a single chit fund by ID
  async getChitFundById(id: number): Promise<ChitFund | null> {
    const response = await fetch(`${API_BASE_URL}/chit-fund/${id}`, {
      headers: getApiHeaders(),
    });
    const result: ApiResponse<ChitFund> = await response.json();
    return result.success ? result.data || null : null;
  },

  // Create a new chit fund
  async createChitFund(chitFund: CreateChitFundData): Promise<ChitFund | null> {
    const response = await fetch(`${API_BASE_URL}/chit-fund`, {
      method: 'POST',
      headers: {
        ...getApiHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(chitFund),
    });
    const result: ApiResponse<ChitFund> = await response.json();
    return result.success ? result.data || null : null;
  },

  // Update a chit fund
  async updateChitFund(id: number, chitFund: Partial<CreateChitFundData>): Promise<ChitFund | null> {
    const response = await fetch(`${API_BASE_URL}/chit-fund/${id}`, {
      method: 'PUT',
      headers: {
        ...getApiHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(chitFund),
    });
    const result: ApiResponse<ChitFund> = await response.json();
    return result.success ? result.data || null : null;
  },

  // Delete a chit fund
  async deleteChitFund(id: number): Promise<boolean> {
    const response = await fetch(`${API_BASE_URL}/chit-fund/${id}`, {
      method: 'DELETE',
      headers: getApiHeaders(),
    });
    const result: ApiResponse<void> = await response.json();
    return result.success;
  },
};

// Chit Fund Member API calls
export const chitFundMemberApi = {
  // Get all members for a chit fund
  async getMembersByChitFund(chitFundId: number): Promise<ChitFundMember[]> {
    const response = await fetch(`${API_BASE_URL}/chit-fund/${chitFundId}/members`, {
      headers: getApiHeaders(),
    });
    const result: ApiResponse<ChitFundMember[]> = await response.json();
    return result.success ? result.data || [] : [];
  },

  // Create a new member
  async createMember(member: CreateMemberData): Promise<ChitFundMember | null> {
    try {
      console.log('API: Creating member with data:', member);
      const response = await fetch(`${API_BASE_URL}/chit-fund/members`, {
        method: 'POST',
        headers: {
          ...getApiHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(member),
      });
      
      console.log('API: Response status:', response.status);
      console.log('API: Response ok:', response.ok);
      
      if (!response.ok) {
        console.error('API: HTTP error response:', response.status, response.statusText);
        const errorText = await response.text();
        console.error('API: Error response body:', errorText);
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result: ApiResponse<ChitFundMember> = await response.json();
      console.log('API: Response data:', result);
      
      if (!result.success) {
        console.error('API: Member creation failed:', result.message);
        throw new Error(result.message || 'Member creation failed');
      }
      
      if (!result.data) {
        console.error('API: No member data in successful response');
        throw new Error('No member data returned');
      }
      
      console.log('API: Member created successfully:', result.data);
      return result.data;
    } catch (error) {
      console.error('API: Error creating member:', error);
      throw error;
    }
  },

  // Update a member
  async updateMember(memberId: number, member: Partial<CreateMemberData>): Promise<ChitFundMember | null> {
    const response = await fetch(`${API_BASE_URL}/chit-fund/members/${memberId}`, {
      method: 'PUT',
      headers: {
        ...getApiHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(member),
    });
    const result: ApiResponse<ChitFundMember> = await response.json();
    return result.success ? result.data || null : null;
  },

  // Delete a member
  async deleteMember(memberId: number): Promise<boolean> {
    const response = await fetch(`${API_BASE_URL}/chit-fund/members/${memberId}`, {
      method: 'DELETE',
      headers: getApiHeaders(),
    });
    const result: ApiResponse<void> = await response.json();
    return result.success;
  },
};

// Chit Fund Transaction API calls
export const chitFundTransactionApi = {
  // Get all transactions for a chit fund
  async getTransactionsByChitFund(chitFundId: number): Promise<ChitFundTransaction[]> {
    const response = await fetch(`${API_BASE_URL}/chit-fund/${chitFundId}/transactions`, {
      headers: getApiHeaders(),
    });
    const result: ApiResponse<ChitFundTransaction[]> = await response.json();
    return result.success ? result.data || [] : [];
  },

  // Create a new transaction
  async createTransaction(transaction: CreateTransactionData): Promise<ChitFundTransaction | null> {
    const response = await fetch(`${API_BASE_URL}/chit-fund/transactions`, {
      method: 'POST',
      headers: {
        ...getApiHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(transaction),
    });
    const result: ApiResponse<ChitFundTransaction> = await response.json();
    return result.success ? result.data || null : null;
  },

  // Create multiple transactions (for monthly processing)
  async createMultipleTransactions(transactions: CreateTransactionData[]): Promise<ChitFundTransaction[]> {
    const results: ChitFundTransaction[] = [];
    
    for (const transaction of transactions) {
      const result = await this.createTransaction(transaction);
      if (result) {
        results.push(result);
      }
    }
    
    return results;
  },

  // Update a transaction
  async updateTransaction(transactionId: number, transaction: Partial<CreateTransactionData>): Promise<ChitFundTransaction | null> {
    const response = await fetch(`${API_BASE_URL}/chit-fund/transactions/${transactionId}`, {
      method: 'PUT',
      headers: {
        ...getApiHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(transaction),
    });
    const result: ApiResponse<ChitFundTransaction> = await response.json();
    return result.success ? result.data || null : null;
  },

  // Delete a transaction
  async deleteTransaction(transactionId: number): Promise<boolean> {
    const response = await fetch(`${API_BASE_URL}/chit-fund/transactions/${transactionId}`, {
      method: 'DELETE',
      headers: getApiHeaders(),
    });
    const result: ApiResponse<void> = await response.json();
    return result.success;
  },
};

// Monthly Session API calls
export const chitFundMonthlySessionApi = {
  // Create a new monthly session
  async createMonthlySession(session: CreateMonthlySessionData): Promise<ChitFundMonthlySession | null> {
    const response = await fetch(`${API_BASE_URL}/chit-fund/monthly-sessions`, {
      method: 'POST',
      headers: {
        ...getApiHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(session),
    });
    const result: ApiResponse<ChitFundMonthlySession> = await response.json();
    return result.success ? result.data || null : null;
  },

  // Get all monthly sessions
  async getAllMonthlySessions(): Promise<ChitFundMonthlySession[]> {
    const response = await fetch(`${API_BASE_URL}/chit-fund/monthly-sessions`, {
      headers: getApiHeaders(),
    });
    const result: ApiResponse<ChitFundMonthlySession[]> = await response.json();
    return result.success ? result.data || [] : [];
  },

  // Get monthly sessions by chit fund
  async getMonthlySessionsByChitFund(chitFundId: number): Promise<ChitFundMonthlySession[]> {
    const response = await fetch(`${API_BASE_URL}/chit-fund/${chitFundId}/monthly-sessions`, {
      headers: getApiHeaders(),
    });
    const result: ApiResponse<ChitFundMonthlySession[]> = await response.json();
    return result.success ? result.data || [] : [];
  },

  // Get pending monthly session by chit fund
  async getPendingMonthlySession(chitFundId: number): Promise<ChitFundMonthlySession | null> {
    const response = await fetch(`${API_BASE_URL}/chit-fund/${chitFundId}/monthly-sessions/pending`, {
      headers: getApiHeaders(),
    });
    const result: ApiResponse<ChitFundMonthlySession | null> = await response.json();
    return result.success ? result.data || null : null;
  },

  // Update a monthly session
  async updateMonthlySession(sessionId: number, session: Partial<CreateMonthlySessionData>): Promise<ChitFundMonthlySession | null> {
    const response = await fetch(`${API_BASE_URL}/chit-fund/monthly-sessions/${sessionId}`, {
      method: 'PUT',
      headers: {
        ...getApiHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(session),
    });
    const result: ApiResponse<ChitFundMonthlySession> = await response.json();
    return result.success ? result.data || null : null;
  },

  // Delete a monthly session
  async deleteMonthlySession(sessionId: number): Promise<boolean> {
    const response = await fetch(`${API_BASE_URL}/chit-fund/monthly-sessions/${sessionId}`, {
      method: 'DELETE',
      headers: getApiHeaders(),
    });
    const result: ApiResponse<void> = await response.json();
    return result.success;
  },
};
