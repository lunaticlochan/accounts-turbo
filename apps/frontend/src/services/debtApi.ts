import type {
  DebtRecord,
  DebtTransaction,
  CreateDebtRecordDto,
  UpdateDebtRecordDto,
  CreateDebtTransactionDto,
  UpdateDebtTransactionDto,
  DebtSummary,
  ApiResponse,
} from '../types/debt';
import { API_BASE_URL, getApiHeaders } from '../config/api';

class DebtApiService {
  // Debt Record endpoints
  async createDebtRecord(data: CreateDebtRecordDto): Promise<ApiResponse<DebtRecord>> {
    const response = await fetch(`${API_BASE_URL}/debt/records`, {
      method: 'POST',
      headers: getApiHeaders(),
      body: JSON.stringify(data),
    });
    return response.json();
  }

  async getAllDebtRecords(): Promise<ApiResponse<DebtRecord[]>> {
    const response = await fetch(`${API_BASE_URL}/debt/records`, {
      headers: getApiHeaders(),
    });
    return response.json();
  }

  async getDebtRecord(id: number): Promise<ApiResponse<DebtRecord>> {
    const response = await fetch(`${API_BASE_URL}/debt/records/${id}`, {
      headers: getApiHeaders(),
    });
    return response.json();
  }

  async updateDebtRecord(id: number, data: UpdateDebtRecordDto): Promise<ApiResponse<DebtRecord>> {
    const response = await fetch(`${API_BASE_URL}/debt/records/${id}`, {
      method: 'PATCH',
      headers: getApiHeaders(),
      body: JSON.stringify(data),
    });
    return response.json();
  }

  async deleteDebtRecord(id: number): Promise<ApiResponse<void>> {
    const response = await fetch(`${API_BASE_URL}/debt/records/${id}`, {
      method: 'DELETE',
      headers: getApiHeaders(),
    });
    return response.json();
  }

  // Debt Transaction endpoints
  async createDebtTransaction(data: CreateDebtTransactionDto): Promise<ApiResponse<DebtTransaction>> {
    const response = await fetch(`${API_BASE_URL}/debt/transactions`, {
      method: 'POST',
      headers: {
        ...getApiHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return response.json();
  }

  async getAllTransactions(debtRecordId?: number): Promise<ApiResponse<DebtTransaction[]>> {
    const url = debtRecordId 
      ? `${API_BASE_URL}/debt/transactions?debtRecordId=${debtRecordId}`
      : `${API_BASE_URL}/debt/transactions`;
    const response = await fetch(url, {
      headers: getApiHeaders(),
    });
    return response.json();
  }

  async updateDebtTransaction(id: number, data: UpdateDebtTransactionDto): Promise<ApiResponse<DebtTransaction>> {
    const response = await fetch(`${API_BASE_URL}/debt/transactions/${id}`, {
      method: 'PATCH',
      headers: {
        ...getApiHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return response.json();
  }

  async deleteDebtTransaction(id: number): Promise<ApiResponse<void>> {
    const response = await fetch(`${API_BASE_URL}/debt/transactions/${id}`, {
      method: 'DELETE',
      headers: getApiHeaders(),
    });
    return response.json();
  }

  // Summary endpoint
  async getDebtSummary(): Promise<ApiResponse<DebtSummary>> {
    const response = await fetch(`${API_BASE_URL}/debt/summary`);
    return response.json();
  }
}

export const debtApi = new DebtApiService();
