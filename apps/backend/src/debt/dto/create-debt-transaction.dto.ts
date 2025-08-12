import { IsNumber, IsString, IsNotEmpty, IsEnum, IsDateString, IsPositive } from 'class-validator';

export class CreateDebtTransactionDto {
  @IsNumber()
  @IsPositive()
  debtRecordId: number;

  @IsEnum(['borrowed', 'returned'])
  type: 'borrowed' | 'returned';

  @IsNumber()
  @IsPositive()
  amount: number;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsDateString()
  date: string;
}
