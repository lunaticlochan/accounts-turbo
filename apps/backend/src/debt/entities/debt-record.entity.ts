import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('debt_records')
export class DebtRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  personName: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalBorrowed: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalReturned: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  remaining: number;

  @OneToMany('DebtTransaction', 'debtRecord', { cascade: true })
  transactions: any[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
