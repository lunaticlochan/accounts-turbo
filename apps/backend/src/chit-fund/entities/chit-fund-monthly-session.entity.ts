import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ChitFund } from './chit-fund.entity';
import { ChitFundMember } from './chit-fund-member.entity';

@Entity('chit_fund_monthly_sessions')
export class ChitFundMonthlySession {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  chitFundId: number;

  @Column({ type: 'int' })
  month: number; // which month of the chit fund

  @Column({ type: 'date' })
  transactionDate: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  bidAmount: number;

  @Column({ type: 'int' })
  bidWinnerId: number;

  @Column({ type: 'enum', enum: ['pending', 'finalized', 'cancelled'], default: 'pending' })
  status: 'pending' | 'finalized' | 'cancelled';

  @Column({ type: 'json', nullable: true })
  memberPayments: { memberId: number; paid: boolean; amount: number }[];

  @ManyToOne(() => ChitFund)
  @JoinColumn({ name: 'chitFundId' })
  chitFund: ChitFund;

  @ManyToOne(() => ChitFundMember)
  @JoinColumn({ name: 'bidWinnerId' })
  bidWinner: ChitFundMember;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
