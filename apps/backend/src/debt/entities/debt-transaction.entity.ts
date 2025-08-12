import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('debt_transactions')
export class DebtTransaction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  debtRecordId: number;

  @Column({ type: 'enum', enum: ['borrowed', 'returned'] })
  type: 'borrowed' | 'returned';

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'date' })
  date: string;

  @ManyToOne('DebtRecord', 'transactions', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'debtRecordId' })
  debtRecord: any;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
