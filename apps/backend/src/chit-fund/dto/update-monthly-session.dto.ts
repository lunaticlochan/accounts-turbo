import { IsOptional, IsArray, IsEnum } from 'class-validator';

export class UpdateMonthlySessionDto {
  @IsOptional()
  @IsEnum(['pending', 'finalized', 'cancelled'])
  status?: 'pending' | 'finalized' | 'cancelled';

  @IsOptional()
  @IsArray()
  memberPayments?: { memberId: number; paid: boolean; amount: number }[];
}
