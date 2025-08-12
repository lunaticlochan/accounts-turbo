import { IsString, IsNumber, IsDateString, IsBoolean, IsOptional } from 'class-validator';

export class CreateChitFundMemberDto {
  @IsNumber()
  chitFundId: number;

  @IsString()
  name: string;

  @IsString()
  phoneNumber: string;

  @IsDateString()
  joinDate: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
