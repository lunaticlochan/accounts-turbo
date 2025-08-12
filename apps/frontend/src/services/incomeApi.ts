import { API_BASE_URL, getApiHeaders } from '../config/api';

export interface Income {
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

export const incomeApi = {
  async getAllIncomes(): Promise<ApiResponse<Income[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/income`, {
        headers: getApiHeaders(),
      });
      const result = await response.json();
      return {
        success: response.ok,
        data: result.success ? result.data.data : [],
        message: result.message
      };
    } catch (error) {
      console.error('Failed to fetch incomes:', error);
      return {
        success: false,
        data: [],
        message: 'Failed to fetch incomes'
      };
    }
  },

  async createIncome(incomeData: Omit<Income, 'id'>): Promise<ApiResponse<Income>> {
    try {
      const response = await fetch(`${API_BASE_URL}/income`, {
        method: 'POST',
        headers: getApiHeaders(),
        body: JSON.stringify(incomeData),
      });
      const result = await response.json();
      return {
        success: response.ok,
        data: result.data,
        message: result.message
      };
    } catch (error) {
      console.error('Failed to create income:', error);
      return {
        success: false,
        message: 'Failed to create income'
      };
    }
  },

  async updateIncome(id: number, incomeData: Omit<Income, 'id'>): Promise<ApiResponse<Income>> {
    try {
      const response = await fetch(`${API_BASE_URL}/income/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(incomeData),
      });
      const result = await response.json();
      return {
        success: response.ok,
        data: result.data,
        message: result.message
      };
    } catch (error) {
      console.error('Failed to update income:', error);
      return {
        success: false,
        message: 'Failed to update income'
      };
    }
  },

  async deleteIncome(id: number): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/income/${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      return {
        success: response.ok,
        message: result.message
      };
    } catch (error) {
      console.error('Failed to delete income:', error);
      return {
        success: false,
        message: 'Failed to delete income'
      };
    }
  },

  async getCategories(): Promise<ApiResponse<string[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/income/categories`);
      const result = await response.json();
      return {
        success: response.ok,
        data: result.data,
        message: result.message
      };
    } catch (error) {
      console.error('Failed to fetch income categories:', error);
      return {
        success: false,
        data: ['Salary', 'Freelance', 'Investment', 'Business', 'Rental', 'Other'],
        message: 'Failed to fetch categories'
      };
    }
  }
};
