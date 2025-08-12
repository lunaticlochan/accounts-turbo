import { IsNumber, IsString, IsDateString, IsIn, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateIncomeDto {
  @ApiProperty({
    description: 'The amount of money received',
    example: 3500.0,
    minimum: 0.01,
    type: 'number',
    format: 'decimal',
  })
  @IsNumber()
  @Min(0.01)
  amount: number;

  @ApiProperty({
    description: 'Category of the income for categorization',
    example: 'Salary',
    enum: [
      'Salary',
      'Freelance',
      'Investment',
      'Business',
      'Rental',
      'Other',
    ],
    enumName: 'IncomeCategory',
  })
  @IsString()
  @IsIn([
    'Salary',
    'Freelance',
    'Investment',
    'Business',
    'Rental',
    'Other',
  ])
  category: string;

  @ApiProperty({
    description: 'Detailed description of the income source',
    example: 'Monthly salary from ABC Company',
    maxLength: 255,
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Date when the income was received (YYYY-MM-DD format)',
    example: '2024-01-01',
    format: 'date',
  })
  @IsDateString()
  date: string;
}
