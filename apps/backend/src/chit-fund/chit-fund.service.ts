import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChitFund } from './entities/chit-fund.entity';
import { ChitFundMember } from './entities/chit-fund-member.entity';
import { ChitFundTransaction } from './entities/chit-fund-transaction.entity';
import { ChitFundMonthlySession } from './entities/chit-fund-monthly-session.entity';
import { CreateChitFundDto } from './dto/create-chit-fund.dto';
import { UpdateChitFundDto } from './dto/update-chit-fund.dto';
import { CreateChitFundMemberDto } from './dto/create-chit-fund-member.dto';
import { UpdateChitFundMemberDto } from './dto/update-chit-fund-member.dto';
import { CreateChitFundTransactionDto } from './dto/create-chit-fund-transaction.dto';
import { UpdateChitFundTransactionDto } from './dto/update-chit-fund-transaction.dto';
import { CreateMonthlySessionDto } from './dto/create-monthly-session.dto';
import { UpdateMonthlySessionDto } from './dto/update-monthly-session.dto';
import { ApiResponse } from '../common/interfaces/api-response.interface';

@Injectable()
export class ChitFundService {
  constructor(
    @InjectRepository(ChitFund)
    private chitFundRepository: Repository<ChitFund>,
    @InjectRepository(ChitFundMember)
    private chitFundMemberRepository: Repository<ChitFundMember>,
    @InjectRepository(ChitFundTransaction)
    private chitFundTransactionRepository: Repository<ChitFundTransaction>,
    @InjectRepository(ChitFundMonthlySession)
    private chitFundMonthlySessionRepository: Repository<ChitFundMonthlySession>,
  ) {}

  // Chit Fund CRUD Operations
  async createChitFund(createChitFundDto: CreateChitFundDto): Promise<ApiResponse<ChitFund>> {
    try {
      const chitFund = this.chitFundRepository.create(createChitFundDto);
      const savedChitFund = await this.chitFundRepository.save(chitFund);
      return {
        success: true,
        message: 'Chit fund created successfully',
        data: savedChitFund,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create chit fund',
      };
    }
  }

  async findAllChitFunds(): Promise<ApiResponse<ChitFund[]>> {
    try {
      const chitFunds = await this.chitFundRepository.find({
        order: { createdAt: 'DESC' },
      });
      return {
        success: true,
        message: 'Chit funds retrieved successfully',
        data: chitFunds,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve chit funds',
      };
    }
  }

  async findOneChitFund(id: number): Promise<ApiResponse<ChitFund>> {
    try {
      const chitFund = await this.chitFundRepository.findOne({ where: { id } });
      if (!chitFund) {
        return {
          success: false,
          message: `Chit fund with ID ${id} not found`,
        };
      }
      return {
        success: true,
        message: 'Chit fund retrieved successfully',
        data: chitFund,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve chit fund',
      };
    }
  }

  async updateChitFund(id: number, updateChitFundDto: UpdateChitFundDto): Promise<ApiResponse<ChitFund>> {
    try {
      const chitFundResponse = await this.findOneChitFund(id);
      if (!chitFundResponse.success) {
        return chitFundResponse;
      }

      const chitFund = chitFundResponse.data!;
      Object.assign(chitFund, updateChitFundDto);
      const updatedChitFund = await this.chitFundRepository.save(chitFund);

      return {
        success: true,
        message: 'Chit fund updated successfully',
        data: updatedChitFund,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to update chit fund',
      };
    }
  }

  async removeChitFund(id: number): Promise<ApiResponse<void>> {
    try {
      // Check if chit fund exists
      const chitFund = await this.chitFundRepository.findOne({ where: { id } });
      if (!chitFund) {
        return {
          success: false,
          message: `Chit fund with ID ${id} not found`,
        };
      }

      // Delete related records in the correct order due to foreign key constraints
      // 1. Delete transactions first (they depend on members and chit fund)
      await this.chitFundTransactionRepository.delete({ chitFundId: id });
      
      // 2. Delete monthly sessions (they depend on members and chit fund)
      await this.chitFundMonthlySessionRepository.delete({ chitFundId: id });
      
      // 3. Delete members (they depend on chit fund)
      await this.chitFundMemberRepository.delete({ chitFundId: id });
      
      // 4. Finally delete the chit fund itself
      await this.chitFundRepository.delete(id);

      return {
        success: true,
        message: 'Chit fund and all related data deleted successfully',
      };
    } catch (error) {
      console.error('Error deleting chit fund:', error);
      return {
        success: false,
        message: 'Failed to delete chit fund: ' + error.message,
      };
    }
  }

  // Chit Fund Member CRUD Operations
  async addMember(createMemberDto: CreateChitFundMemberDto): Promise<ApiResponse<ChitFundMember>> {
    try {
      const member = this.chitFundMemberRepository.create(createMemberDto);
      const savedMember = await this.chitFundMemberRepository.save(member);
      return {
        success: true,
        message: 'Member added successfully',
        data: savedMember,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to add member',
      };
    }
  }

  async getChitFundMembers(chitFundId: number): Promise<ApiResponse<ChitFundMember[]>> {
    try {
      const members = await this.chitFundMemberRepository.find({
        where: { chitFundId },
        order: { createdAt: 'ASC' },
      });
      return {
        success: true,
        message: 'Members retrieved successfully',
        data: members,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve members',
      };
    }
  }

  async updateMember(id: number, updateMemberDto: UpdateChitFundMemberDto): Promise<ApiResponse<ChitFundMember>> {
    try {
      const member = await this.chitFundMemberRepository.findOne({ where: { id } });
      if (!member) {
        return {
          success: false,
          message: `Member with ID ${id} not found`,
        };
      }

      Object.assign(member, updateMemberDto);
      const updatedMember = await this.chitFundMemberRepository.save(member);

      return {
        success: true,
        message: 'Member updated successfully',
        data: updatedMember,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to update member',
      };
    }
  }

  async removeMember(id: number): Promise<ApiResponse<void>> {
    try {
      const result = await this.chitFundMemberRepository.delete(id);
      if (result.affected === 0) {
        return {
          success: false,
          message: `Member with ID ${id} not found`,
        };
      }
      return {
        success: true,
        message: 'Member removed successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to remove member',
      };
    }
  }

  // Chit Fund Transaction CRUD Operations
  async addTransaction(createTransactionDto: CreateChitFundTransactionDto): Promise<ApiResponse<ChitFundTransaction>> {
    try {
      const transaction = this.chitFundTransactionRepository.create(createTransactionDto);
      const savedTransaction = await this.chitFundTransactionRepository.save(transaction);
      return {
        success: true,
        message: 'Transaction added successfully',
        data: savedTransaction,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to add transaction',
      };
    }
  }

  async getChitFundTransactions(chitFundId: number): Promise<ApiResponse<ChitFundTransaction[]>> {
    try {
      const transactions = await this.chitFundTransactionRepository.find({
        where: { chitFundId },
        relations: ['member'],
        order: { transactionDate: 'DESC' },
      });
      return {
        success: true,
        message: 'Transactions retrieved successfully',
        data: transactions,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve transactions',
      };
    }
  }

  async updateTransaction(id: number, updateTransactionDto: UpdateChitFundTransactionDto): Promise<ApiResponse<ChitFundTransaction>> {
    try {
      const transaction = await this.chitFundTransactionRepository.findOne({ where: { id } });
      if (!transaction) {
        return {
          success: false,
          message: `Transaction with ID ${id} not found`,
        };
      }

      Object.assign(transaction, updateTransactionDto);
      const updatedTransaction = await this.chitFundTransactionRepository.save(transaction);

      return {
        success: true,
        message: 'Transaction updated successfully',
        data: updatedTransaction,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to update transaction',
      };
    }
  }

  async removeTransaction(id: number): Promise<ApiResponse<void>> {
    try {
      const result = await this.chitFundTransactionRepository.delete(id);
      if (result.affected === 0) {
        return {
          success: false,
          message: `Transaction with ID ${id} not found`,
        };
      }
      return {
        success: true,
        message: 'Transaction deleted successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to delete transaction',
      };
    }
  }

  // Statistics and Reports
  async getChitFundStats(chitFundId: number): Promise<ApiResponse<any>> {
    try {
      const chitFund = await this.chitFundRepository.findOne({ where: { id: chitFundId } });
      if (!chitFund) {
        return {
          success: false,
          message: `Chit fund with ID ${chitFundId} not found`,
        };
      }

      const totalContributions = await this.chitFundTransactionRepository
        .createQueryBuilder('transaction')
        .select('SUM(transaction.amount)', 'total')
        .where('transaction.chitFundId = :chitFundId', { chitFundId })
        .andWhere('transaction.type = :type', { type: 'contribution' })
        .getRawOne();

      const totalWithdrawals = await this.chitFundTransactionRepository
        .createQueryBuilder('transaction')
        .select('SUM(transaction.amount)', 'total')
        .where('transaction.chitFundId = :chitFundId', { chitFundId })
        .andWhere('transaction.type = :type', { type: 'withdrawal' })
        .getRawOne();

      const memberCount = await this.chitFundMemberRepository.count({
        where: { chitFundId, isActive: true },
      });

      const transactionCount = await this.chitFundTransactionRepository.count({
        where: { chitFundId },
      });

      return {
        success: true,
        message: 'Chit fund statistics retrieved successfully',
        data: {
          chitFundName: chitFund.name,
          totalAmount: chitFund.totalAmount,
          totalContributions: parseFloat(totalContributions.total) || 0,
          totalWithdrawals: parseFloat(totalWithdrawals.total) || 0,
          activeMemberCount: memberCount,
          transactionCount,
          remainingAmount: chitFund.totalAmount - (parseFloat(totalWithdrawals.total) || 0),
        },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve chit fund statistics',
      };
    }
  }

  // Monthly Session CRUD Operations
  async createMonthlySession(createMonthlySessionDto: CreateMonthlySessionDto): Promise<ApiResponse<ChitFundMonthlySession>> {
    try {
      const session = this.chitFundMonthlySessionRepository.create(createMonthlySessionDto);
      const savedSession = await this.chitFundMonthlySessionRepository.save(session);
      return {
        success: true,
        message: 'Monthly session created successfully',
        data: savedSession,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create monthly session',
      };
    }
  }

  async getAllMonthlySessions(): Promise<ApiResponse<ChitFundMonthlySession[]>> {
    try {
      const sessions = await this.chitFundMonthlySessionRepository.find({
        relations: ['chitFund', 'bidWinner'],
      });
      return {
        success: true,
        message: 'Monthly sessions retrieved successfully',
        data: sessions,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve monthly sessions',
      };
    }
  }

  async getMonthlySessionsByChitFund(chitFundId: number): Promise<ApiResponse<ChitFundMonthlySession[]>> {
    try {
      const sessions = await this.chitFundMonthlySessionRepository.find({
        where: { chitFundId },
        relations: ['chitFund', 'bidWinner'],
      });
      return {
        success: true,
        message: 'Monthly sessions retrieved successfully',
        data: sessions,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve monthly sessions',
      };
    }
  }

  async getPendingMonthlySessionByChitFund(chitFundId: number): Promise<ApiResponse<ChitFundMonthlySession | null>> {
    try {
      const session = await this.chitFundMonthlySessionRepository.findOne({
        where: { chitFundId, status: 'pending' },
        relations: ['chitFund', 'bidWinner'],
      });
      return {
        success: true,
        message: session ? 'Pending session found' : 'No pending session found',
        data: session,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve pending session',
      };
    }
  }

  async updateMonthlySession(id: number, updateMonthlySessionDto: UpdateMonthlySessionDto): Promise<ApiResponse<ChitFundMonthlySession>> {
    try {
      const session = await this.chitFundMonthlySessionRepository.findOne({ where: { id } });
      if (!session) {
        return {
          success: false,
          message: 'Monthly session not found',
        };
      }

      await this.chitFundMonthlySessionRepository.update(id, updateMonthlySessionDto);
      const updatedSession = await this.chitFundMonthlySessionRepository.findOne({
        where: { id },
        relations: ['chitFund', 'bidWinner'],
      });

      return {
        success: true,
        message: 'Monthly session updated successfully',
        data: updatedSession!,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to update monthly session',
      };
    }
  }

  async deleteMonthlySession(id: number): Promise<ApiResponse<boolean>> {
    try {
      const session = await this.chitFundMonthlySessionRepository.findOne({ where: { id } });
      if (!session) {
        return {
          success: false,
          message: 'Monthly session not found',
        };
      }

      await this.chitFundMonthlySessionRepository.delete(id);
      return {
        success: true,
        message: 'Monthly session deleted successfully',
        data: true,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to delete monthly session',
      };
    }
  }
}
