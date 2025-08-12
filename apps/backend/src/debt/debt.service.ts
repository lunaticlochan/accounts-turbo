import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DebtRecord } from './entities/debt-record.entity';
import { DebtTransaction } from './entities/debt-transaction.entity';
import { CreateDebtRecordDto } from './dto/create-debt-record.dto';
import { UpdateDebtRecordDto } from './dto/update-debt-record.dto';
import { CreateDebtTransactionDto } from './dto/create-debt-transaction.dto';
import { UpdateDebtTransactionDto } from './dto/update-debt-transaction.dto';
import { ApiResponse } from '../common/interfaces/api-response.interface';

@Injectable()
export class DebtService {
  constructor(
    @InjectRepository(DebtRecord)
    private debtRecordRepository: Repository<DebtRecord>,
    @InjectRepository(DebtTransaction)
    private debtTransactionRepository: Repository<DebtTransaction>,
  ) {}

  // Debt Record CRUD Operations
  async createDebtRecord(createDebtRecordDto: CreateDebtRecordDto): Promise<ApiResponse<DebtRecord>> {
    try {
      const debtRecord = this.debtRecordRepository.create({
        ...createDebtRecordDto,
        totalBorrowed: 0,
        totalReturned: 0,
        remaining: 0,
      });
      const savedDebtRecord = await this.debtRecordRepository.save(debtRecord);
      return {
        success: true,
        message: 'Debt record created successfully',
        data: savedDebtRecord,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create debt record',
      };
    }
  }

  async findAllDebtRecords(): Promise<ApiResponse<DebtRecord[]>> {
    try {
      const debtRecords = await this.debtRecordRepository.find({
        relations: ['transactions'],
        order: {
          createdAt: 'DESC',
          transactions: {
            date: 'DESC',
          },
        },
      });
      return {
        success: true,
        message: 'Debt records retrieved successfully',
        data: debtRecords,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve debt records',
      };
    }
  }

  async findOneDebtRecord(id: number): Promise<ApiResponse<DebtRecord>> {
    try {
      const debtRecord = await this.debtRecordRepository.findOne({
        where: { id },
        relations: ['transactions'],
        order: {
          transactions: {
            date: 'DESC',
          },
        },
      });
      if (!debtRecord) {
        return {
          success: false,
          message: `Debt record with ID ${id} not found`,
        };
      }
      return {
        success: true,
        message: 'Debt record retrieved successfully',
        data: debtRecord,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve debt record',
      };
    }
  }

  async updateDebtRecord(id: number, updateDebtRecordDto: UpdateDebtRecordDto): Promise<ApiResponse<DebtRecord>> {
    try {
      const debtRecord = await this.debtRecordRepository.findOne({ where: { id } });
      if (!debtRecord) {
        return {
          success: false,
          message: `Debt record with ID ${id} not found`,
        };
      }
      
      await this.debtRecordRepository.update(id, updateDebtRecordDto);
      const updatedDebtRecord = await this.debtRecordRepository.findOne({
        where: { id },
        relations: ['transactions'],
      });
      
      return {
        success: true,
        message: 'Debt record updated successfully',
        data: updatedDebtRecord!,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to update debt record',
      };
    }
  }

  async removeDebtRecord(id: number): Promise<ApiResponse<void>> {
    try {
      const debtRecord = await this.debtRecordRepository.findOne({ where: { id } });
      if (!debtRecord) {
        return {
          success: false,
          message: `Debt record with ID ${id} not found`,
        };
      }

      // Delete related transactions first
      await this.debtTransactionRepository.delete({ debtRecordId: id });
      
      // Delete the debt record
      await this.debtRecordRepository.delete(id);

      return {
        success: true,
        message: 'Debt record and all related transactions deleted successfully',
      };
    } catch (error) {
      console.error('Error deleting debt record:', error);
      return {
        success: false,
        message: 'Failed to delete debt record: ' + error.message,
      };
    }
  }

  // Debt Transaction CRUD Operations
  async createDebtTransaction(createDebtTransactionDto: CreateDebtTransactionDto): Promise<ApiResponse<DebtTransaction>> {
    try {
      // Check if debt record exists
      const debtRecord = await this.debtRecordRepository.findOne({
        where: { id: createDebtTransactionDto.debtRecordId },
      });
      if (!debtRecord) {
        return {
          success: false,
          message: 'Debt record not found',
        };
      }

      // Create the transaction
      const transaction = this.debtTransactionRepository.create(createDebtTransactionDto);
      const savedTransaction = await this.debtTransactionRepository.save(transaction);

      // Recalculate totals for the debt record
      await this.recalculateDebtTotals(createDebtTransactionDto.debtRecordId);

      return {
        success: true,
        message: 'Debt transaction created successfully',
        data: savedTransaction,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create debt transaction',
      };
    }
  }

  async findAllTransactions(debtRecordId?: number): Promise<ApiResponse<DebtTransaction[]>> {
    try {
      const whereCondition = debtRecordId ? { debtRecordId } : {};
      const transactions = await this.debtTransactionRepository.find({
        where: whereCondition,
        relations: ['debtRecord'],
        order: { date: 'DESC' },
      });
      return {
        success: true,
        message: 'Debt transactions retrieved successfully',
        data: transactions,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve debt transactions',
      };
    }
  }

  async updateDebtTransaction(id: number, updateDebtTransactionDto: UpdateDebtTransactionDto): Promise<ApiResponse<DebtTransaction>> {
    try {
      const transaction = await this.debtTransactionRepository.findOne({ where: { id } });
      if (!transaction) {
        return {
          success: false,
          message: `Debt transaction with ID ${id} not found`,
        };
      }

      const debtRecordId = transaction.debtRecordId;
      await this.debtTransactionRepository.update(id, updateDebtTransactionDto);
      
      // Recalculate totals for the debt record
      await this.recalculateDebtTotals(debtRecordId);

      const updatedTransaction = await this.debtTransactionRepository.findOne({
        where: { id },
        relations: ['debtRecord'],
      });

      return {
        success: true,
        message: 'Debt transaction updated successfully',
        data: updatedTransaction!,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to update debt transaction',
      };
    }
  }

  async removeDebtTransaction(id: number): Promise<ApiResponse<void>> {
    try {
      const transaction = await this.debtTransactionRepository.findOne({ where: { id } });
      if (!transaction) {
        return {
          success: false,
          message: `Debt transaction with ID ${id} not found`,
        };
      }

      const debtRecordId = transaction.debtRecordId;
      await this.debtTransactionRepository.delete(id);
      
      // Recalculate totals for the debt record
      await this.recalculateDebtTotals(debtRecordId);

      return {
        success: true,
        message: 'Debt transaction deleted successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to delete debt transaction',
      };
    }
  }

  // Helper method to recalculate debt totals
  private async recalculateDebtTotals(debtRecordId: number): Promise<void> {
    const transactions = await this.debtTransactionRepository.find({
      where: { debtRecordId },
    });

    const totalBorrowed = transactions
      .filter(t => t.type === 'borrowed')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalReturned = transactions
      .filter(t => t.type === 'returned')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const remaining = totalBorrowed - totalReturned;

    await this.debtRecordRepository.update(debtRecordId, {
      totalBorrowed,
      totalReturned,
      remaining,
    });
  }

  // Get debt summary
  async getDebtSummary(): Promise<ApiResponse<any>> {
    try {
      const debtRecords = await this.debtRecordRepository.find();
      
      const totalOutstandingDebt = debtRecords.reduce((sum, debt) => sum + Number(debt.remaining), 0);
      const totalBorrowed = debtRecords.reduce((sum, debt) => sum + Number(debt.totalBorrowed), 0);
      const totalReturned = debtRecords.reduce((sum, debt) => sum + Number(debt.totalReturned), 0);
      const activeDebts = debtRecords.filter(debt => Number(debt.remaining) > 0).length;
      const totalPeople = debtRecords.length;

      return {
        success: true,
        message: 'Debt summary retrieved successfully',
        data: {
          totalOutstandingDebt,
          totalBorrowed,
          totalReturned,
          activeDebts,
          totalPeople,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve debt summary',
      };
    }
  }
}
