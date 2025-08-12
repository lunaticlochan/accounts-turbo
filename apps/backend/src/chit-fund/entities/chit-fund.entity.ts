import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('chit_funds')
export class ChitFund {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalAmount: number;

  @Column({ type: 'int' })
  duration: number; // in months

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 5.00 })
  commissionPercentage: number; // Commission percentage (e.g., 5.00 for 5%)

  @Column({ type: 'date' })
  startDate: string;

  @Column({ type: 'enum', enum: ['active', 'completed', 'pending'], default: 'pending' })
  status: 'active' | 'completed' | 'pending';

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
