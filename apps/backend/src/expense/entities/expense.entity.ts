import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('expenses')
export class Expense {
  @ApiProperty({ description: 'Unique identifier for the expense' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Amount of the expense', example: 25.50 })
  @Column('decimal', { precision: 10, scale: 2 })
  amount: number;

  @ApiProperty({ description: 'Category of the expense', example: 'food' })
  @Column({ type: 'varchar', length: 50 })
  category: string;

  @ApiProperty({ description: 'Description of the expense', example: 'Lunch at restaurant' })
  @Column({ type: 'varchar', length: 255 })
  description: string;

  @ApiProperty({ description: 'Date of the expense', example: '2024-01-15' })
  @Column({ type: 'date' })
  date: string;

  @ApiProperty({ description: 'Timestamp when the expense was created' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Timestamp when the expense was last updated' })
  @UpdateDateColumn()
  updatedAt: Date;
}
