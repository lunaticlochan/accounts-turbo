import { IsNumber, IsString, IsDateString, IsIn, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateExpenseDto {
  @ApiProperty({
    description: 'The amount of money spent',
    example: 25.50,
    minimum: 0.01,
    type: 'number',
    format: 'decimal'
  })
  @IsNumber()
  @Min(0.01)
  amount: number;

  @ApiProperty({
    description: 'Category of the expense for better organization',
    example: 'Food & Dining',
    enum: ['Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 'Bills', 'Healthcare', 'Education', 'Travel', 'Other'],
    enumName: 'ExpenseCategory'
  })
  @IsString()
  @IsIn(['Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 'Bills', 'Healthcare', 'Education', 'Travel', 'Other'])
  category: string;

  @ApiProperty({
    description: 'Detailed description of what the expense was for',
    example: 'Lunch at Italian restaurant downtown',
    maxLength: 255
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Date when the expense occurred (YYYY-MM-DD format)',
    example: '2024-01-15',
    format: 'date'
  })
  @IsDateString()
  date: string;
}
