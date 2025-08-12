import { IsString, IsNumber, IsDateString, IsEnum, IsOptional } from 'class-validator';

export class CreateChitFundDto {
  @IsString()
  name: string;

  @IsNumber()
  totalAmount: number;

  @IsNumber()
  duration: number;

  @IsNumber()
  commissionPercentage: number;

  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsEnum(['active', 'completed', 'pending'])
  status?: 'active' | 'completed' | 'pending';
}
