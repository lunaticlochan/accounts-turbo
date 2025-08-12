import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('incomes')
export class Income {
  @ApiProperty({ description: 'Unique identifier for the income' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Amount of the income', example: 3500.00 })
  @Column('decimal', { precision: 10, scale: 2 })
  amount: number;

  @ApiProperty({ description: 'Category of the income', example: 'Salary' })
  @Column({ type: 'varchar', length: 50 })
  category: string;

  @ApiProperty({ description: 'Description of the income', example: 'Monthly salary' })
  @Column({ type: 'varchar', length: 255 })
  description: string;

  @ApiProperty({ description: 'Date of the income', example: '2024-01-01' })
  @Column({ type: 'date' })
  date: string;

  @ApiProperty({ description: 'Timestamp when the income was created' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Timestamp when the income was last updated' })
  @UpdateDateColumn()
  updatedAt: Date;
}
