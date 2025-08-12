import { IsString, IsNumber, IsDateString, IsEnum, IsOptional } from 'class-validator';

export class CreateChitFundTransactionDto {
  @IsNumber()
  chitFundId: number;

  @IsNumber()
  memberId: number;

  @IsNumber()
  amount: number;

  @IsDateString()
  transactionDate: string;

  @IsNumber()
  month: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(['contribution', 'withdrawal', 'penalty', 'bonus'])
  type: 'contribution' | 'withdrawal' | 'penalty' | 'bonus';
}
