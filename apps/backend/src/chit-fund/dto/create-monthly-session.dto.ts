import { IsNotEmpty, IsNumber, IsString, IsDateString, IsArray, IsOptional } from 'class-validator';

export class CreateMonthlySessionDto {
  @IsNotEmpty()
  @IsNumber()
  chitFundId: number;

  @IsNotEmpty()
  @IsNumber()
  month: number;

  @IsNotEmpty()
  @IsDateString()
  transactionDate: string;

  @IsNotEmpty()
  @IsNumber()
  bidAmount: number;

  @IsNotEmpty()
  @IsNumber()
  bidWinnerId: number;

  @IsOptional()
  @IsArray()
  memberPayments?: { memberId: number; paid: boolean; amount: number }[];
}
