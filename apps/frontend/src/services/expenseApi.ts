import { API_BASE_URL, getApiHeaders } from '../config/api';

export interface Expense {
  id: number;
  amount: number;
  category: string;
  description: string;
  date: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export const expenseApi = {
  async getAllExpenses(): Promise<ApiResponse<Expense[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/expense`, {
        headers: getApiHeaders(),
      });
      const result = await response.json();
      return {
        success: response.ok,
        data: result.success ? result.data.data : [],
        message: result.message
      };
    } catch (error) {
      console.error('Failed to fetch expenses:', error);
      return {
        success: false,
        data: [],
        message: 'Failed to fetch expenses'
      };
    }
  },

  async createExpense(expenseData: Omit<Expense, 'id'>): Promise<ApiResponse<Expense>> {
    try {
      const response = await fetch(`${API_BASE_URL}/expense`, {
        method: 'POST',
        headers: getApiHeaders(),
        body: JSON.stringify(expenseData),
      });
      const result = await response.json();
      return {
        success: response.ok,
        data: result.data,
        message: result.message
      };
    } catch (error) {
      console.error('Failed to create expense:', error);
      return {
        success: false,
        message: 'Failed to create expense'
      };
    }
  },

  async updateExpense(id: number, expenseData: Omit<Expense, 'id'>): Promise<ApiResponse<Expense>> {
    try {
      const response = await fetch(`${API_BASE_URL}/expense/${id}`, {
        method: 'PUT',
        headers: getApiHeaders(),
        body: JSON.stringify(expenseData),
      });
      const result = await response.json();
      return {
        success: response.ok,
        data: result.data,
        message: result.message
      };
    } catch (error) {
      console.error('Failed to update expense:', error);
      return {
        success: false,
        message: 'Failed to update expense'
      };
    }
  },

  async deleteExpense(id: number): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/expense/${id}`, {
        method: 'DELETE',
        headers: getApiHeaders(),
      });
      const result = await response.json();
      return {
        success: response.ok,
        message: result.message
      };
    } catch (error) {
      console.error('Failed to delete expense:', error);
      return {
        success: false,
        message: 'Failed to delete expense'
      };
    }
  },

  async getCategories(): Promise<ApiResponse<string[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/expense/categories`);
      const result = await response.json();
      return {
        success: response.ok,
        data: result.data,
        message: result.message
      };
    } catch (error) {
      console.error('Failed to fetch expense categories:', error);
      return {
        success: false,
        data: ['Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 'Bills', 'Healthcare', 'Education', 'Travel', 'Other'],
        message: 'Failed to fetch categories'
      };
    }
  }
};
