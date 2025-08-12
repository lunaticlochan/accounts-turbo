import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ChitFund } from './chit-fund.entity';
import { ChitFundMember } from './chit-fund-member.entity';

@Entity('chit_fund_transactions')
export class ChitFundTransaction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  chitFundId: number;

  @Column({ type: 'int' })
  memberId: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'date' })
  transactionDate: string;

  @Column({ type: 'int' })
  month: number; // which month of the chit fund

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: ['contribution', 'withdrawal', 'penalty', 'bonus'] })
  type: 'contribution' | 'withdrawal' | 'penalty' | 'bonus';

  @ManyToOne(() => ChitFund)
  @JoinColumn({ name: 'chitFundId' })
  chitFund: ChitFund;

  @ManyToOne(() => ChitFundMember)
  @JoinColumn({ name: 'memberId' })
  member: ChitFundMember;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
