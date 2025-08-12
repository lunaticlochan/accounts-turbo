import { IsString, IsNotEmpty, Length } from 'class-validator';

export class CreateDebtRecordDto {
  @IsString()
  @IsNotEmpty()
  @Length(1, 255)
  personName: string;
}
