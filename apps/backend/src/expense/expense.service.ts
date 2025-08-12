import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { GetExpensesQueryDto } from './dto/get-expenses-query.dto';
import { Expense } from './entities/expense.entity';
import { ApiResponse } from '../common/interfaces/api-response.interface';

@Injectable()
export class ExpenseService {
  constructor(
    @InjectRepository(Expense)
    private expenseRepository: Repository<Expense>,
  ) {}

  async create(createExpenseDto: CreateExpenseDto): Promise<ApiResponse<Expense>> {
    try {
      const expense = this.expenseRepository.create(createExpenseDto);
      const savedExpense = await this.expenseRepository.save(expense);
      return {
        success: true,
        message: 'Expense created successfully',
        data: savedExpense,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create expense',
      };
    }
  }

  async findAll(query: GetExpensesQueryDto): Promise<ApiResponse<{ data: Expense[]; total: number }>> {
    try {
      const queryBuilder = this.expenseRepository.createQueryBuilder('expense');

      if (query.category) {
        queryBuilder.andWhere('expense.category = :category', { category: query.category });
      }

      if (query.startDate && query.endDate) {
        queryBuilder.andWhere('expense.date BETWEEN :startDate AND :endDate', {
          startDate: query.startDate,
          endDate: query.endDate,
        });
      } else if (query.startDate) {
        queryBuilder.andWhere('expense.date >= :startDate', { startDate: query.startDate });
      } else if (query.endDate) {
        queryBuilder.andWhere('expense.date <= :endDate', { endDate: query.endDate });
      }

      queryBuilder.orderBy('expense.date', 'DESC');

      const [data, total] = await queryBuilder.getManyAndCount();

      return {
        success: true,
        message: 'Expense records retrieved successfully',
        data: { data, total },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve expense records',
      };
    }
  }

  async findOne(id: number): Promise<ApiResponse<Expense>> {
    try {
      const expense = await this.expenseRepository.findOne({ where: { id } });
      if (!expense) {
        return {
          success: false,
          message: `Expense with ID ${id} not found`,
        };
      }
      return {
        success: true,
        message: 'Expense record retrieved successfully',
        data: expense,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve expense record',
      };
    }
  }

  async update(id: number, updateExpenseDto: UpdateExpenseDto): Promise<ApiResponse<Expense>> {
    try {
      const expenseResponse = await this.findOne(id);
      if (!expenseResponse.success) {
        return expenseResponse;
      }
      
      const expense = expenseResponse.data!;
      Object.assign(expense, updateExpenseDto);
      const updatedExpense = await this.expenseRepository.save(expense);
      
      return {
        success: true,
        message: 'Expense updated successfully',
        data: updatedExpense,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to update expense',
      };
    }
  }

  async remove(id: number): Promise<ApiResponse<void>> {
    try {
      const result = await this.expenseRepository.delete(id);
      if (result.affected === 0) {
        return {
          success: false,
          message: `Expense with ID ${id} not found`,
        };
      }
      return {
        success: true,
        message: 'Expense deleted successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to delete expense',
      };
    }
  }

  async getStats(): Promise<ApiResponse<{ totalExpenses: number; monthlyExpenses: number; transactionCount: number }>> {
    try {
      const total = await this.expenseRepository
        .createQueryBuilder('expense')
        .select('SUM(expense.amount)', 'totalExpenses')
        .getRawOne();

      const thisMonth = new Date().toISOString().slice(0, 7);
      const monthlyTotal = await this.expenseRepository
        .createQueryBuilder('expense')
        .select('SUM(expense.amount)', 'monthlyExpenses')
        .where('expense.date LIKE :month', { month: `${thisMonth}%` })
        .getRawOne();

      const transactionCount = await this.expenseRepository.count();

      return {
        success: true,
        message: 'Expense statistics retrieved successfully',
        data: {
          totalExpenses: parseFloat(total.totalExpenses) || 0,
          monthlyExpenses: parseFloat(monthlyTotal.monthlyExpenses) || 0,
          transactionCount,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve expense statistics',
      };
    }
  }

  getCategories(): ApiResponse<string[]> {
    return {
      success: true,
      message: 'Expense categories retrieved successfully',
      data: [
        'Food & Dining',
        'Transportation',
        'Shopping',
        'Entertainment',
        'Bills',
        'Healthcare',
        'Education',
        'Travel',
        'Other',
      ],
    };
  }
}
