import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateIncomeDto } from './dto/create-income.dto';
import { UpdateIncomeDto } from './dto/update-income.dto';
import { GetIncomeQueryDto } from './dto/get-income-query.dto';
import { Income } from './entities/income.entity';
import { ApiResponse } from '../common/interfaces/api-response.interface';

@Injectable()
export class IncomeService {
  constructor(
    @InjectRepository(Income)
    private incomeRepository: Repository<Income>,
  ) {}

  async create(createIncomeDto: CreateIncomeDto): Promise<ApiResponse<Income>> {
    try {
      const income = this.incomeRepository.create(createIncomeDto);
      const savedIncome = await this.incomeRepository.save(income);
      return {
        success: true,
        message: 'Income created successfully',
        data: savedIncome,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create income',
      };
    }
  }

  async findAll(query: GetIncomeQueryDto): Promise<ApiResponse<{ data: Income[]; total: number }>> {
    try {
      const queryBuilder = this.incomeRepository.createQueryBuilder('income');

      if (query.category) {
        queryBuilder.andWhere('income.category = :category', { category: query.category });
      }

      if (query.startDate && query.endDate) {
        queryBuilder.andWhere('income.date BETWEEN :startDate AND :endDate', {
          startDate: query.startDate,
          endDate: query.endDate,
        });
      } else if (query.startDate) {
        queryBuilder.andWhere('income.date >= :startDate', { startDate: query.startDate });
      } else if (query.endDate) {
        queryBuilder.andWhere('income.date <= :endDate', { endDate: query.endDate });
      }

      queryBuilder.orderBy('income.date', 'DESC');

      const [data, total] = await queryBuilder.getManyAndCount();

      return {
        success: true,
        message: 'Income records retrieved successfully',
        data: { data, total },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve income records',
      };
    }
  }

  async findOne(id: number): Promise<ApiResponse<Income>> {
    try {
      const income = await this.incomeRepository.findOne({ where: { id } });
      if (!income) {
        return {
          success: false,
          message: `Income with ID ${id} not found`,
        };
      }
      return {
        success: true,
        message: 'Income record retrieved successfully',
        data: income,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve income record',
      };
    }
  }

  async update(id: number, updateIncomeDto: UpdateIncomeDto): Promise<ApiResponse<Income>> {
    try {
      const incomeResponse = await this.findOne(id);
      if (!incomeResponse.success) {
        return incomeResponse;
      }
      
      const income = incomeResponse.data!;
      Object.assign(income, updateIncomeDto);
      const updatedIncome = await this.incomeRepository.save(income);
      
      return {
        success: true,
        message: 'Income updated successfully',
        data: updatedIncome,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to update income',
      };
    }
  }

  async remove(id: number): Promise<ApiResponse<void>> {
    try {
      const result = await this.incomeRepository.delete(id);
      if (result.affected === 0) {
        return {
          success: false,
          message: `Income with ID ${id} not found`,
        };
      }
      return {
        success: true,
        message: 'Income deleted successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to delete income',
      };
    }
  }

  async getStats(): Promise<ApiResponse<{ totalIncome: number; monthlyIncome: number; incomeCount: number }>> {
    try {
      const total = await this.incomeRepository
        .createQueryBuilder('income')
        .select('SUM(income.amount)', 'totalIncome')
        .getRawOne();

      const thisMonth = new Date().toISOString().slice(0, 7);
      const monthlyTotal = await this.incomeRepository
        .createQueryBuilder('income')
        .select('SUM(income.amount)', 'monthlyIncome')
        .where('income.date LIKE :month', { month: `${thisMonth}%` })
        .getRawOne();
      const incomeCount = await this.incomeRepository.count();

      return {
        success: true,
        message: 'Income statistics retrieved successfully',
        data: {
          totalIncome: parseFloat(total.totalIncome) || 0,
          monthlyIncome: parseFloat(monthlyTotal.monthlyIncome) || 0,
          incomeCount,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve income statistics',
      };
    }
  }

  getCategories(): ApiResponse<string[]> {
    return {
      success: true,
      message: 'Income categories retrieved successfully',
      data: [
        'Salary',
        'Freelance',
        'Investment',
        'Business',
        'Rental',
        'Other',
      ],
    };
  }
}
