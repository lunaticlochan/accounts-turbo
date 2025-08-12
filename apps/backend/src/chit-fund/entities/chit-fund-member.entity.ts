import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ChitFund } from './chit-fund.entity';

@Entity('chit_fund_members')
export class ChitFundMember {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  chitFundId: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 15 })
  phoneNumber: string;

  @Column({ type: 'date' })
  joinDate: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @ManyToOne(() => ChitFund)
  @JoinColumn({ name: 'chitFundId' })
  chitFund: ChitFund;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
